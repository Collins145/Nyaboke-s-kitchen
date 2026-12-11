$env:BROWSER='none'
Set-Location "c:\Users\HP\Desktop\Nyaboke's_kitchen\frontend"
npm start 2>&1 | Out-File -FilePath "c:\Users\HP\Desktop\Nyaboke's_kitchen\devserver.log" -Encoding utf8
