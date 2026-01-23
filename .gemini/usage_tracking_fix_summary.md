# AI Usage Tracking Fix - Summary

## Problem
The AI Model Usage in Settings was showing **highly inflated costs** (e.g., $11.44 when actual cost was $0.01 for 3 questions).

## Root Causes Identified

### 1. **Token Estimation Instead of Actual Counts**
- The system was **estimating** tokens using a simple formula: `text.length / 4`
- This is highly inaccurate and can vary significantly from actual API token counts
- Different AI models tokenize text differently

### 2. **Tracking Entire Conversation History**
- On **every** request, the system was counting:
  - The entire conversation history (all previous messages)
  - The huge system prompt (hundreds of words of character instructions)
  - Both input and output for every message again and again
- This caused exponential cost inflation with each new message

### 3. **No Actual Usage Data from APIs**
- OpenAI, Anthropic, and Google APIs all return **actual token counts** in their responses
- The system was ignoring this real data and using estimations instead

## Solutions Implemented

### 1. **Updated Usage Tracker to Accept Actual Token Counts**
- `recordUsage()` now accepts optional `actualInputTokens` and `actualOutputTokens` parameters
- Falls back to estimation only when actual tokens are not provided
- Logs whether data is "actual" or "estimated" for transparency

**File**: `client/src/lib/usage-tracker.ts`

### 2. **Extract Actual Token Usage from API Responses**
All API call functions now return token usage data:

#### **OpenAI-compatible APIs** (OpenAI, Grok, LLAMA):
```typescript
usage: {
  inputTokens: data.usage.prompt_tokens,
  outputTokens: data.usage.completion_tokens
}
```

#### **Anthropic Claude**:
```typescript
usage: {
  inputTokens: data.usage.input_tokens,
  outputTokens: data.usage.output_tokens
}
```

#### **Google Gemini**:
```typescript
usage: {
  inputTokens: data.usageMetadata.promptTokenCount,
  outputTokens: data.usageMetadata.candidatesTokenCount
}
```

**Files Modified**:
- `client/src/lib/ai-commercial.ts` - Mobile/direct API calls
- `server/routes.ts` - Web proxy API calls

### 3. **Track Only Current Message, Not Full History**
Changed from:
```typescript
// OLD - tracks entire conversation history
const inputText = messagesWithSystem.map(m => m.content).join(' ');
recordAIUsage(inputText, response);
```

To:
```typescript
// NEW - tracks only the current user message
const lastUserMessage = request.messages[request.messages.length - 1];
const userMessageText = lastUserMessage?.content || '';
recordAIUsage(
  userMessageText,
  apiResponse.text,
  apiResponse.usage?.inputTokens,  // ACTUAL tokens from API
  apiResponse.usage?.outputTokens  // ACTUAL tokens from API
);
```

**File**: `client/src/lib/ai-commercial.ts`

## Expected Results

### Before Fix:
- **3 questions** = **$11.44** (inflated ~1000x due to counting history + system prompts + estimation errors)

### After Fix:
- **Accurate tracking** based on actual API usage
- Only current message tokens counted
- Real costs matching OpenAI dashboard
- Example: 3 questions should now show ~$0.01 (matching actual cost)

## Impact

✅ **Accurate Cost Tracking**: Shows real costs matching AI provider dashboards  
✅ **Proper Budget Management**: Users can set realistic budgets  
✅ **Transparent Logging**: Console shows whether tokens are "actual" or "estimated"  
✅ **Works on All Platforms**: Mobile (direct API) and Web (proxy) both fixed  
✅ **All Providers Supported**: OpenAI, Anthropic, Google, Grok, LLAMA

## Testing Recommendations

1. Clear existing usage data (or use the "Reset Stats" button in Settings)
2. Ask a few questions in different dialogues
3. Check the AI Model Usage section in Settings
4. Verify costs match your AI provider's dashboard
5. Check browser console for log messages showing "actual" token counts

## Notes

- The system will still use estimation as a **fallback** if the API doesn't return usage data
- Estimation is clearly labeled in console logs as "(estimated)" vs "(actual)"
- Historical data before this fix will remain inflated - use "Reset Stats" to start fresh
