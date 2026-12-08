@echo off
chcp 65001 >nul
title Serveo 隧道 —— 关闭本窗口即停止对外分享
echo 固定地址: https://xjd-eco.serveousercontent.com
echo 正在连接 serveo.net ...
:retry
ssh -o StrictHostKeyChecking=accept-new -o ServerAliveInterval=30 -R xjd-eco:80:localhost:3000 serveo.net
echo 连接断开，10 秒后自动重连（关闭窗口可停止）...
timeout /t 10 /nobreak >nul
goto retry