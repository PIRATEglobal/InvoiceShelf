<?php

namespace Modules\TemplateEditor;

use JsonException;
use stdClass;

// Closed subset used by the bundled v1 contract. Never load a schema supplied by a client.
final class DesignPackage
{
    public static function read(string $raw): stdClass
    {
        abort_if(strlen($raw) > 32768, 413);
        try {
            $package = json_decode($raw, false, 16, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            abort(422);
        }
        $schema = json_decode(file_get_contents(__DIR__.'/../invoice-v1.schema.json'), true, 32, JSON_THROW_ON_ERROR);
        abort_unless(self::matches($schema, $package), 422);

        return $package;
    }

    private static function matches(array $rule, mixed $value): bool
    {
        if (isset($rule['const'])) {
            return $rule['const'] === $value;
        }
        if (isset($rule['enum'])) {
            return in_array($value, $rule['enum'], true);
        }
        switch ($rule['type'] ?? null) {
            case 'object':
                if (! $value instanceof stdClass) {
                    return false;
                }
                foreach ($rule['required'] as $name) {
                    if (! property_exists($value, $name)) {
                        return false;
                    }
                }
                foreach ($value as $key => $child) {
                    if (! isset($rule['properties'][$key]) || ! self::matches($rule['properties'][$key], $child)) {
                        return false;
                    }
                }

                return true;
            case 'array':
                if (! is_array($value) || count($value) > $rule['maxItems']) {
                    return false;
                }
                foreach ($value as $item) {
                    if (! self::matches($rule['items'], $item)) {
                        return false;
                    }
                }
                foreach ($rule['allOf'] as $condition) {
                    if (! in_array($condition['contains']['const'], $value, true)) {
                        return false;
                    }
                }

                return count(array_unique($value)) === count($value);
            case 'integer':return is_int($value) && $value >= $rule['minimum'] && $value <= $rule['maximum'];
            case 'boolean':return is_bool($value);
            case 'string':return is_string($value) && mb_strlen($value) <= $rule['maxLength'] && (! isset($rule['pattern']) || preg_match('~'.$rule['pattern'].'~uD', $value) === 1);
            default:return false;
        }
    }
}
