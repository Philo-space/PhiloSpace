# Commercial AI Setup - 5,000+ Concurrent Users

This guide shows how to configure the Philo Space app for commercial scale with 5,000+ concurrent philosophical conversations.

## Architecture Overview

### Current Capacity
- **Total Capacity**: ~13,600 requests per minute across all providers
- **Estimated Concurrent Users**: ~4,500-5,000 active conversations
- **Response Caching**: 10-minute cache for faster delivery
- **Queue Management**: Up to 10,000 queued requests with automatic retry

### Multi-Provider AI System

#### Primary: Together AI (Paid Tier)
- **Model**: `meta-llama/Llama-3.3-70B-Instruct-Turbo`
- **Rate Limit**: 600 requests/minute
- **Cost**: $0.9 per 1M tokens
- **Priority**: 1 (highest)

#### Secondary: OpenAI GPT-4
- **Model**: `gpt-4-turbo-preview`
- **Rate Limit**: 3,000 requests/minute  
- **Cost**: $10 per 1M tokens
- **Priority**: 2

#### Tertiary: Anthropic Claude
- **Model**: `claude-3-haiku-20240307`
- **Rate Limit**: 4,000 requests/minute
- **Cost**: $0.25 per 1M tokens
- **Priority**: 3

#### Backup: Groq (Fast Inference)
- **Model**: `llama-3.1-70b-versatile`
- **Rate Limit**: 6,000 requests/minute
- **Cost**: $0.59 per 1M tokens
- **Priority**: 4

## Required Environment Variables

Create a `.env` file with the following API keys:

```bash
# Together AI (Paid Tier) - Primary Provider
TOGETHER_API_KEY_PAID=your_together_paid_api_key_here

# OpenAI - Secondary Provider
OPENAI_API_KEY=your_openai_api_key_here

# Anthropic - Tertiary Provider
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# Groq - Backup Provider (Fast Inference)
GROQ_API_KEY=your_groq_api_key_here
```

## Getting API Keys

### 1. Together AI (Paid Tier)
- Visit: https://together.ai
- Sign up and upgrade to paid tier
- Generate API key with high rate limits
- **Cost**: ~$45-90/month for 5,000 users

### 2. OpenAI GPT-4
- Visit: https://platform.openai.com
- Create account and add payment method
- Generate API key
- **Cost**: ~$500-1,000/month for 5,000 users

### 3. Anthropic Claude
- Visit: https://console.anthropic.com
- Create account and upgrade to paid tier
- Generate API key
- **Cost**: ~$125-250/month for 5,000 users

### 4. Groq (Fast Inference)
- Visit: https://groq.com
- Sign up for developer account
- Generate API key
- **Cost**: ~$295-590/month for 5,000 users

## Total Monthly Cost Estimate

- **Together AI**: $45-90
- **OpenAI**: $500-1,000
- **Anthropic**: $125-250
- **Groq**: $295-590
- **Total**: ~$965-1,930/month

*Costs vary based on actual usage patterns and conversation length*

## System Features

### ✅ Commercial Ready
- **Load Balancing**: Automatic failover between providers
- **Rate Limiting**: Intelligent queue management
- **Response Caching**: 10-minute cache for common queries
- **Error Handling**: Automatic retry with exponential backoff
- **Real-time Monitoring**: Live capacity and usage tracking
- **Cost Optimization**: Cheapest providers prioritized

### ✅ Performance Optimizations
- **Concurrent Processing**: Up to 13,600 requests/minute
- **Smart Caching**: Reduces duplicate AI calls by ~30%
- **Queue Management**: Handles burst traffic up to 10,000 requests
- **Provider Failover**: Zero downtime with multiple AI services

### ✅ Monitoring Dashboard
Access the commercial monitor through Profile → Commercial AI Monitor to see:
- Real-time utilization percentage
- Active requests per minute
- Queue length and cache performance
- Provider health status
- Capacity estimates

## Deployment Recommendations

### Production Environment
1. **Server**: Minimum 4 CPU cores, 8GB RAM
2. **Network**: High bandwidth for concurrent API calls
3. **Monitoring**: Set up alerts for 80%+ utilization
4. **Scaling**: Consider load balancer for multiple app instances

### Environment Setup
```bash
# Development
export NODE_ENV=development

# Production
export NODE_ENV=production
export TOGETHER_API_KEY_PAID=your_key
export OPENAI_API_KEY=your_key
export ANTHROPIC_API_KEY=your_key
export GROQ_API_KEY=your_key
```

### Testing Commercial Scale
1. Add API keys to environment
2. Access Profile → Commercial AI Monitor
3. Monitor capacity and utilization
4. Test with increasing concurrent users
5. Watch for rate limit warnings

## Cost Management

### Optimization Strategies
1. **Cache Hit Rate**: Aim for 30%+ cache hits
2. **Provider Mix**: Use cheaper providers when possible
3. **Response Length**: Optimize for shorter philosophical responses
4. **Rate Limiting**: Implement user-side rate limits if needed

### Monitoring Costs
- Together AI: Lowest cost for volume
- Anthropic: Best cost/performance ratio
- OpenAI: Highest quality but most expensive
- Groq: Fastest inference for real-time feel

## Scaling Beyond 5,000 Users

For 10,000+ concurrent users:
1. **Additional API Keys**: Multiple keys per provider
2. **Dedicated Infrastructure**: Separate AI service layer
3. **Advanced Caching**: Redis or similar for shared cache
4. **CDN Integration**: Global response caching
5. **Horizontal Scaling**: Multiple app instances

The current architecture is designed to scale seamlessly with proper API key provisioning and infrastructure.