# 生态联盟 · 一键开公网链接（双击「一键开链接.bat」）
# 关闭弹出的 Serveo 黑窗口 = 停止对外分享
$ErrorActionPreference = "SilentlyContinue"
$SiteUrl = "https://xjd-eco.serveousercontent.com"
$Sub = "xjd-eco"
$AppDir = "D:\WorkSpace\生态联盟"
$NodeExe = "C:\Users\zbl_1993\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
$PnpmJs = "C:\Users\zbl_1993\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\pnpm\bin\pnpm.mjs"

Write-Host "== 生态联盟 分享链接 ==" -ForegroundColor Cyan
Write-Host ("固定地址: " + $SiteUrl) -ForegroundColor Cyan

# 只保留一个隧道进程
Get-CimInstance Win32_Process | Where-Object { $_.Name -eq "ssh.exe" -and $_.CommandLine -like "*serveo.net*" } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
Start-Sleep -Seconds 1
Write-Host "启动 Serveo 隧道窗口（保持它开着即可）..." -ForegroundColor Yellow
Start-Process -FilePath "$AppDir\隧道窗口.cmd"
Start-Sleep -Seconds 10

# 重启站点并指向固定域名
Get-NetTCPConnection -LocalPort 3000 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
Start-Sleep -Seconds 2
$env:APP_BASE_URL = $SiteUrl
$env:XJDAO_FRONTEND_ORIGIN = $SiteUrl + "/mock-xjdao"
$env:XJDAO_API_ORIGIN = $SiteUrl + "/mock-xjdao"
$env:XJDAO_REDIRECT_URI = $SiteUrl + "/api/auth/xjdao/callback"
$env:RICE_API_BASE_URL = $SiteUrl + "/mock-xjdao"
$env:RICE_CHECKOUT_ORIGIN = $SiteUrl
$env:RICE_RETURN_URL = $SiteUrl + "/rice/return"
Start-Process -FilePath $NodeExe -ArgumentList $PnpmJs,"start" -WorkingDirectory $AppDir -WindowStyle Hidden

for ($i = 0; $i -lt 90; $i++) {
  try { $r = Invoke-WebRequest -Uri "http://127.0.0.1:3000/api/health" -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { break } } catch {}
  Start-Sleep -Seconds 1
}

try {
  $r = Invoke-WebRequest -Uri ($SiteUrl + "/api/health") -UseBasicParsing -TimeoutSec 20
  Write-Host "公网状态: OK" -ForegroundColor Green
} catch {
  Write-Host "公网还没通（隧道刚起需 10~30 秒），稍等刷新即可。" -ForegroundColor Yellow
}
Start-Process $SiteUrl
Write-Host ("链接: " + $SiteUrl)
Write-Host "保持 Serveo 窗口开着；关掉即停止对外。" -ForegroundColor DarkGray
Read-Host "按回车关闭本窗口（站点与隧道继续运行）"