<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class AdminManagementController extends Controller
{
    public function createMarketingAdmin(Request $request)
    {
        $payload = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'phone' => ['nullable', 'string', 'max:30'],
        ]);

        $result = $this->forwardCreateAdmin(
            config('services.marketing.base_url'),
            config('services.marketing.create_admin_endpoint'),
            config('services.marketing.token'),
            $payload
        );

        return response()->json([
            'message' => $result['ok']
                ? 'Berhasil mengirim permintaan create admin pemasaran.'
                : 'Gagal mengirim permintaan create admin pemasaran.',
            'result' => $result,
        ], $result['ok'] ? 201 : 502);
    }

    public function createInternalAdmin(Request $request)
    {
        $payload = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $result = $this->forwardCreateAdmin(
            config('services.internal.base_url'),
            config('services.internal.create_admin_endpoint'),
            config('services.internal.token'),
            $payload
        );

        return response()->json([
            'message' => $result['ok']
                ? 'Berhasil mengirim permintaan create admin internal.'
                : 'Gagal mengirim permintaan create admin internal.',
            'result' => $result,
        ], $result['ok'] ? 201 : 502);
    }

    private function forwardCreateAdmin(?string $baseUrl, ?string $endpoint, ?string $token, array $payload): array
    {
        if (! $baseUrl) {
            return [
                'ok' => false,
                'status' => 500,
                'message' => 'Base URL belum dikonfigurasi.',
                'data' => null,
            ];
        }

        $url = rtrim($baseUrl, '/').'/'.ltrim((string) $endpoint, '/');
        $request = Http::acceptJson()->timeout(15);

        if ($token) {
            $request = $request->withToken($token);
        }

        try {
            $response = $request->post($url, $payload);

            return [
                'ok' => $response->successful(),
                'status' => $response->status(),
                'message' => $response->successful() ? 'OK' : 'Permintaan ditolak oleh sistem tujuan.',
                'data' => $response->json(),
            ];
        } catch (\Throwable $exception) {
            return [
                'ok' => false,
                'status' => 500,
                'message' => 'Request error: '.$exception->getMessage(),
                'data' => null,
            ];
        }
    }
}
