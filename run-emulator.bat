@echo off
setlocal

set JAVA_HOME=C:\Program Files\Java\jdk-17.0.19
set ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk
set ANDROID_SDK_ROOT=%LOCALAPPDATA%\Android\Sdk
set PATH=%CD%\bin;%JAVA_HOME%\bin;%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\emulator;%PATH%
set GRADLE_OPTS=-Djavax.net.ssl.trustStoreType=Windows-ROOT

echo ======================================
echo   Gestion Contacts - Lancement
echo ======================================
echo.

cd /d "%~dp0"

echo [1] Build de l'application...
call cordova build android
if errorlevel 1 (
    echo ERREUR lors du build !
    pause
    exit /b 1
)

echo.
echo [2] Lancement sur l'emulateur...
call cordova run android --emulator

pause
