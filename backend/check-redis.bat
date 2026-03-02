@echo off
REM Redis Installation Check Script for Windows

echo.
echo ================================================
echo   Redis Installation Check
echo ================================================
echo.

REM Check if redis-cli exists in PATH
where redis-cli >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] Redis CLI found in PATH
    echo.
    redis-cli --version
    echo.
    echo Testing connection...
    redis-cli ping >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        echo [OK] Redis server is running!
        echo.
        redis-cli info server | findstr "redis_version"
    ) else (
        echo [ERROR] Redis server is NOT running
        echo.
        echo To start Redis, run:
        echo   redis-server
    )
) else (
    echo [NOT FOUND] Redis is not installed
    echo.
    echo ================================================
    echo   How to Install Redis on Windows
    echo ================================================
    echo.
    echo Option 1: Download official Windows port
    echo   https://github.com/tporadowski/redis/releases
    echo   Download and run the .msi installer
    echo.
    echo Option 2: Use Windows Subsystem for Linux (WSL)
    echo   wsl --install
    echo   sudo apt-get install redis-server
    echo   redis-server --daemonize yes
    echo.
    echo Option 3: Use Docker
    echo   docker run -d -p 6379:6379 redis:alpine
    echo.
    echo ================================================
)

echo.
echo Press any key to continue...
pause >nul
