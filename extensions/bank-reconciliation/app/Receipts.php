<?php

namespace Modules\BankReconciliation;

use App\Domains\Money\Models\Currency;
use App\Domains\Purchases\Models\Bill;
use App\Domains\Purchases\Models\Expense;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;

final class Receipts
{
    // A request-local negative lookup avoids scanning both purchase tables for each unmatched debit.
    private array $absent = [];

    public function prepare(int $company, array $rows): void
    {
        $this->absent = [];
        $this->byDay = [];
        $amounts = [];
        foreach ($rows as $b) {
            if ($b['cents'] < 0 && ! $b['hold']) {
                $amounts[-$b['cents']] = true;
            }
        }
        if (! $amounts) {
            return;
        }
        $eur = Currency::where('code', 'EUR')->value('id');
        foreach ([Expense::class => 'amount', Bill::class => 'total'] as $model => $field) {
            if (! Gate::allows('viewAny', $model)) {
                continue;
            }
            foreach (array_chunk(array_keys($amounts), 400) as $chunk) {
                $query = $model::where('company_id', $company)->where('currency_id', $eur)->whereIn($field, $chunk);
                if ($model === Bill::class) {
                    $query->where('status', 'POSTED');
                }
                foreach ($query->distinct()->pluck($field) as $found) {
                    unset($amounts[(int) $found]);
                }
            }
        }
        $this->absent[$company] = $amounts;
    }

    private array $byDay = [];

    private static function matches(?string $number, string $reference): bool
    {
        return mb_strlen((string) $number) >= 4 && preg_match('/(?<![\pL\pN-])'.preg_quote($number, '/').'(?![\pL\pN-])/iu', $reference);
    }

    public function candidates(int $company, array $b, bool $lock = false): array
    {
        if ($b['cents'] >= 0 || ($b['hold'] ?? null)) {
            return [];
        }
        $amount = -$b['cents'];
        if (! $lock && isset($this->absent[$company][$amount])) {
            return [];
        }
        $cacheKey = $company.'-'.$b['day'].'-'.$amount;
        if (! $lock && isset($this->byDay[$cacheKey])) {
            $cached = $this->byDay[$cacheKey];
            foreach ($cached as &$hit) {
                $hit['exact'] = self::matches($hit['number'], $b['reference']);
            }
            unset($hit);

            return $cached;
        }
        $eur = Currency::where('code', 'EUR')->value('id');
        $day = new \DateTimeImmutable($b['day']);
        $result = [];
        $truncated = false;
        foreach (['expense' => Expense::class, 'bill' => Bill::class] as $kind => $model) {
            if (! Gate::allows('viewAny', $model)) {
                continue;
            }
            $bill = $kind === 'bill';
            $date = $bill ? 'document_date' : 'expense_date';
            $query = $model::where('company_id', $company)->where('currency_id', $eur)->where($bill ? 'total' : 'amount', $amount)
                ->whereBetween($date, [$day->modify('-180 days')->format('Y-m-d'), $day->modify('+14 days')->format('Y-m-d')])
                ->with('media')->orderByDesc($date)->orderBy('id');
            if ($bill) {
                $query->where('status', 'POSTED')->with('supplier');
            }
            if ($lock) {
                $query->lockForUpdate();
            }
            $records = $query->limit(51)->get();
            $truncated = $truncated || $records->count() >= 51;
            foreach ($records as $doc) {
                if (! Gate::allows('view', $doc)) {
                    continue;
                }
                $file = $doc->getFirstMedia($bill ? 'purchase_documents' : 'receipts');
                if (! $file) {
                    continue;
                }
                $key = $kind.'-'.$doc->id.'-'.$file->id;
                $number = $bill ? ($doc->reference ?: $doc->number) : $doc->expense_number;
                $label = $bill ? $doc->supplier?->name : strip_tags((string) $doc->notes);
                $dateValue = substr((string) $doc->getRawOriginal($date), 0, 10);
                $exact = self::matches($number, $b['reference']);
                $url = $bill ? '/api/v1/bills/'.$doc->id.'/attachments/'.$file->id : '/api/v1/expenses/'.$doc->id.'/show/receipt';
                $result[] = ['key' => $key, 'kind' => $kind, 'cents' => (int) $doc->getRawOriginal($bill ? 'total' : 'amount'), 'currency' => 'EUR', 'size' => (int) $file->size, 'mime' => $file->mime_type, 'date' => $dateValue, 'number' => $number, 'label' => mb_substr((string) $label, 0, 85), 'file' => $file->file_name, 'url' => $url, 'exact' => (bool) $exact];
            }
        }

        if ($truncated) {
            foreach ($result as &$entry) {
                $entry['truncated'] = true;
            }
            unset($entry);
        }

        if (! $lock) {
            if (count($this->byDay) >= 24) {
                array_shift($this->byDay);
            }
            $this->byDay[$cacheKey] = $result;
        }

        return $result;
    }

    public function download(int $company, array $bank, string $key)
    {
        abort_unless(in_array($key, array_column($this->candidates($company, $bank), 'key'), true), 404);
        [$kind,$record,$media] = explode('-', $key);
        $model = $kind === 'bill' ? Bill::class : Expense::class;
        $doc = $model::where('company_id', $company)->findOrFail($record);
        Gate::authorize('view', $doc);
        $file = $doc->media()->where('collection_name', $kind === 'bill' ? 'purchase_documents' : 'receipts')->findOrFail($media);

        return Storage::disk($file->disk)->download($file->getPathRelativeToRoot(), $file->file_name, ['Cache-Control' => 'private, no-store', 'X-Content-Type-Options' => 'nosniff']);
    }

    public function aiStatus(int $company): string
    {
        return app(ReceiptAdvisor::class)->status($company);
    }

    // Never send raw statements, filenames, account numbers or document contents to the model.
    public static function features(array $b, array $docs): array
    {
        $tokens = fn ($s) => array_unique(preg_split('/[^\pL\pN]+/u', mb_strtolower($s), -1, PREG_SPLIT_NO_EMPTY));
        $bank = $tokens($b['payer'].' '.$b['reference']);
        $result = [];
        foreach (array_values($docs) as $i => $d) {
            $words = $tokens($d['label'].' '.$d['file']);
            $result[] = ['index' => $i + 1, 'days_before_payment' => (int) (new \DateTimeImmutable($d['date']))->diff(new \DateTimeImmutable($b['day']))->format('%r%a'), 'same_reference' => $d['exact'], 'shared_words' => count(array_intersect($bank, $words)), 'word_count' => count($words)];
        }

        return $result;
    }

    public function rank(int $company, array $b, array $docs): ?string
    {
        abort_unless($this->aiStatus($company) === 'ready', 422, 'KI-Assistent nicht verfügbar.');
        abort_unless(count($docs) > 0 && count($docs) <= 20, 422, 'Für die KI-Prüfung werden 1 bis 20 Kandidaten benötigt.');
        $features = self::features($b, $docs);
        try {
            $raw = app(ReceiptAdvisor::class)->choose($company, $features);
        } catch (\Throwable) {
            abort(503, 'KI-Prüfung nicht verfügbar. Manuelle Auswahl bleibt möglich.');
        }

        return self::validatedChoice($raw, $features, $docs);
    }

    public static function validatedChoice(string $raw, array $features, array $docs): ?string
    {
        $value = trim($raw);
        if (! preg_match('/^[1-9][0-9]?$/D', $value)) {
            return null;
        }
        $i = (int) $value - 1;
        if (! isset($features[$i]) || (! $features[$i]['same_reference'] && ! $features[$i]['shared_words'])) {
            return null;
        }

        $signal = fn ($item) => array_diff_key($item, ['index' => 1]);
        foreach ($features as $j => $item) {
            if ($i !== $j && $signal($item) === $signal($features[$i])) {
                return null;
            }
        }

        return $docs[$i]['key'];
    }
}
