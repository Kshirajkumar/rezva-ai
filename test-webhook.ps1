$headers = @{
    "Content-Type"  = "application/json"
    "x-vapi-secret" = "your_vapi_webhook_secret"
}

$body = @{
    message = @{
        type = "end-of-call-report"
        call = @{
            customer = @{
                number = "+15559998888"
            }
        }
        transcript = "Agent: Thank you for calling Rezva AI, how can I help you? Customer: Hi, I'd like to book a table for our anniversary tonight. Agent: Great, for how many? Customer: Two people at 7 PM. Also, can we order the Truffle Risotto in advance? Agent: Certainly, a table for two at 7 PM with a pre-order of Truffle Risotto for your anniversary. See you then!"
        recordingUrl = "https://vapi.ai/mock-recording-url.wav"
        analysis = @{
            structuredData = @{
                customer_name = "Mr. James Bond"
                date = (Get-Date).ToString("yyyy-MM-dd")
                time = "19:00"
                guest_count = 2
                seating_preference = "window"
                occasion = "anniversary"
                occasion_notes = "Please bring out a small cake if possible."
                special_notes = "VIP guest"
                pre_orders = @(
                    @{
                        name = "Truffle Risotto"
                        quantity = 1
                        special_instructions = "Extra truffle shavings"
                    }
                )
            }
        }
    }
} | ConvertTo-Json -Depth 10

Invoke-RestMethod -Uri "http://localhost:3000/api/vapi/webhook" -Method Post -Headers $headers -Body $body
Write-Host "Mock Webhook Sent! Check your local dashboard." -ForegroundColor Green
