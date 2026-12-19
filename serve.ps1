param(
  [int]$Port = 4174
)

$Root = [System.IO.Path]::GetFullPath((Split-Path -Parent $MyInvocation.MyCommand.Path))
$Listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $Port)
$Listener.Start()

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css" = "text/css; charset=utf-8"
  ".js" = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".webmanifest" = "application/manifest+json; charset=utf-8"
  ".svg" = "image/svg+xml"
  ".png" = "image/png"
  ".ico" = "image/x-icon"
}

$Addresses = Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object { $_.IPAddress -ne "127.0.0.1" -and $_.IPAddress -notlike "169.254.*" } |
  Select-Object -ExpandProperty IPAddress

Write-Host "TradeMind is available at:"
Write-Host "  http://localhost:$Port"
foreach ($Address in $Addresses) {
  Write-Host "  http://${Address}:$Port"
}
Write-Host "Open a LAN address on your phone while both devices use the same Wi-Fi."
Write-Host "Press Ctrl+C to stop."

try {
  while ($true) {
    $Client = $Listener.AcceptTcpClient()
    $Stream = $Client.GetStream()
    $RequestBytes = New-Object byte[] 4096
    $ReadCount = $Stream.Read($RequestBytes, 0, $RequestBytes.Length)
    $RequestText = [System.Text.Encoding]::ASCII.GetString($RequestBytes, 0, $ReadCount)
    $RequestLine = ($RequestText -split "`r?`n")[0]
    $RequestParts = $RequestLine -split "\s+"
    $RequestTarget = if ($RequestParts.Length -ge 2) { $RequestParts[1] } else { "/" }
    $RequestPath = [Uri]::UnescapeDataString((($RequestTarget -split '\?')[0]).TrimStart('/'))
    $RequestPath = [Uri]::UnescapeDataString($RequestPath)
    if ([string]::IsNullOrWhiteSpace($RequestPath)) { $RequestPath = "index.html" }

    $SafePath = [System.IO.Path]::GetFullPath((Join-Path $Root $RequestPath))
    $IsInRoot = $SafePath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase)
    $Status = "200 OK"
    $Bytes = $null

    if (-not $IsInRoot -or -not (Test-Path $SafePath -PathType Leaf)) {
      $Status = "404 Not Found"
      $Bytes = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
      $ContentType = "text/plain; charset=utf-8"
    } else {
      $Bytes = [System.IO.File]::ReadAllBytes($SafePath)
      $Extension = [System.IO.Path]::GetExtension($SafePath).ToLowerInvariant()
      $ContentType = if ($MimeTypes[$Extension]) { $MimeTypes[$Extension] } else { "application/octet-stream" }
    }

    $Headers = "HTTP/1.1 $Status`r`nContent-Type: $ContentType`r`nContent-Length: $($Bytes.Length)`r`nCache-Control: no-cache`r`nConnection: close`r`nX-Content-Type-Options: nosniff`r`n`r`n"
    $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Headers)
    $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
    $Stream.Write($Bytes, 0, $Bytes.Length)
    $Stream.Flush()
    $Client.Close()
  }
} finally {
  $Listener.Stop()
}
