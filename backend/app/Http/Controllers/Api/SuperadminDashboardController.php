<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;

class SuperadminDashboardController extends Controller
{
    public function index()
    {
        $marketingResponse = $this->fetchExternalStats(
            config('services.marketing.base_url'),
            config('services.marketing.stats_endpoint'),
            config('services.marketing.token')
        );

        $internalResponse = $this->fetchExternalStats(
            config('services.internal.base_url'),
            config('services.internal.stats_endpoint'),
            config('services.internal.token')
        );

        $marketingStats = $this->normalizeData($marketingResponse['data'] ?? null);
        $internalStats = $this->normalizeData($internalResponse['data'] ?? null);

        return response()->json([
            'combined' => [
                'total_booking' => (int) data_get($marketingStats, 'total_booking', 0),
                'total_perumahan' => (int) data_get($marketingStats, 'total_perumahan_subsidi', 0)
                    + (int) data_get($marketingStats, 'total_perumahan_komersil', 0)
                    + (int) data_get($marketingStats, 'total_perumahan_townhouse', 0),
                'total_tugas' => (int) data_get($internalStats, 'total_tugas', 0),
                'total_proyek' => (int) data_get($internalStats, 'total_proyek', 0),
                'total_laporan_mingguan' => (int) data_get($internalStats, 'total_laporan_mingguan', 0),
                'target_tercapai' => (int) data_get($internalStats, 'target_tercapai', 0),
            ],
            'marketing' => $marketingStats,
            'internal' => $internalStats,
            'sources' => [
                'marketing' => $marketingResponse,
                'internal' => $internalResponse,
            ],
            'generated_at' => now()->toIso8601String(),
        ]);
    }

    private function fetchExternalStats(?string $baseUrl, ?string $endpoint, ?string $token): array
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
            $response = $request->get($url);

            return [
                'ok' => $response->successful(),
                'status' => $response->status(),
                'message' => $response->successful() ? 'OK' : 'Gagal mengambil data.',
                'data' => $response->json(),
            ];
        } catch (RequestException $exception) {
            return [
                'ok' => false,
                'status' => 500,
                'message' => 'Request error: '.$exception->getMessage(),
                'data' => null,
            ];
        } catch (\Throwable $exception) {
            return [
                'ok' => false,
                'status' => 500,
                'message' => 'Unexpected error: '.$exception->getMessage(),
                'data' => null,
            ];
        }
    }

    private function normalizeData(mixed $data): array
    {
        if (! is_array($data)) {
            return [];
        }

        if (isset($data['data']) && is_array($data['data'])) {
            return $data['data'];
        }

        return $data;
    }
}
