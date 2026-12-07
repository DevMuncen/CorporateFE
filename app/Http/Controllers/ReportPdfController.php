<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class ReportPdfController extends ProxyController
{
    public function download(Request $request, string $report)
    {
        $allowed = [
            'distributor-orders',
            'inventory-comparison',
            'distributor-invoices',
            'corporate-invoices',
        ];

        abort_unless(in_array($report, $allowed, true), 404);

        return $this->forward($request, 'GET', "/api/corporate/reports/pdf/{$report}", $request->all());
    }
}
