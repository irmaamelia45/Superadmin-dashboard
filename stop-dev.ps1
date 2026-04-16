$ports = @(8000, 5173)

foreach ($port in $ports) {
  $lines = netstat -ano | Select-String ":$port"

  foreach ($line in $lines) {
    $parts = ($line.ToString() -split "\s+") | Where-Object { $_ -ne "" }
    if ($parts.Length -ge 5) {
      $procId = [int]$parts[-1]
      if ($procId -gt 0) {
        try {
          Stop-Process -Id $procId -Force -ErrorAction Stop
          Write-Host "Stopped process PID $procId on port $port"
        } catch {
          # Ignore processes that already stopped or inaccessible.
        }
      }
    }
  }
}
