<?php

namespace App\Domains\Sales\Application;

use App\Domains\Contacts\Models\Customer;

final class InvoiceRecipient
{
    /** No inference from display, company or shipping names. */
    public static function name(Customer $customer): string
    {
        $name = str((string) $customer->billingAddress?->name)->trim()->toString();
        $company = str((string) $customer->company_name)->trim()->toString();

        return $company !== '' && $company !== $name ? '' : $name;
    }

    public static function complete(Customer $customer): bool
    {
        $address = $customer->billingAddress;

        return self::name($customer) !== ''
            && filled($address?->address_street_1)
            && filled($address?->city)
            && filled($address?->country?->code)
            && (strtoupper($address->country->code) !== 'DE' || filled($address->zip));
    }
}
