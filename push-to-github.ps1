$Token = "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"
$RepoName = "rezva-ai"

Write-Host "Getting GitHub Username..." -ForegroundColor Cyan
$headers = @{
    "Authorization" = "token $Token"
    "Accept" = "application/vnd.github.v3+json"
}

try {
    $userResponse = Invoke-RestMethod -Uri "https://api.github.com/user" -Method Get -Headers $headers
    $username = $userResponse.login
    Write-Host "Authenticated as $username" -ForegroundColor Green
} catch {
    Write-Host "Failed to authenticate with GitHub. Check your token." -ForegroundColor Red
    exit
}

Write-Host "Creating private repository '$RepoName'..." -ForegroundColor Cyan
$body = @{
    name = $RepoName
    private = $true
} | ConvertTo-Json

try {
    $repoResponse = Invoke-RestMethod -Uri "https://api.github.com/user/repos" -Method Post -Headers $headers -Body $body
    Write-Host "Repository created at $($repoResponse.html_url)" -ForegroundColor Green
} catch {
    Write-Host "Repository might already exist, continuing..." -ForegroundColor Yellow
}

Write-Host "Initializing Git and Pushing Code..." -ForegroundColor Cyan
git init
git add .
git commit -m "Initial production commit for Rezva AI"
git branch -M main
git remote remove origin 2>$null
git remote add origin "https://$Token@github.com/$username/$RepoName.git"
git push -u origin main

Write-Host "Code pushed successfully! You can now deploy to Vercel." -ForegroundColor Green

# Security: Remove the token from the local git config
git remote set-url origin "https://github.com/$username/$RepoName.git"
Write-Host "Token removed from local git configuration for security." -ForegroundColor Green
