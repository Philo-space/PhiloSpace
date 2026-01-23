# Token Usage Explanation

## Understanding AI Token Costs

### What Are Tokens?
Tokens are pieces of text that AI models process. OpenAI charges based on tokens, not characters or words.
- ~4 characters = 1 token (approximate)
- OpenAI's actual tokenization can vary

### What You're Charged For

When you send a message to an AI dialogue, OpenAI charges for:

1. **System Prompt** (~150-300 tokens)
   - Character instructions (Socrates, Aristotle, etc.)
   - Behavior guidelines
   - Response format rules
   
2. **Conversation History** (varies)
   - All previous messages in the dialogue
   - Both your questions and AI responses
   
3. **Your Current Message** (varies)
   - Your latest question/input

4. **AI Response** (output tokens, charged separately)
   - The AI's answer to you

### Example Breakdown

For a first message to Socrates:
- System prompt: **~200 tokens** (character description + rules)
- Your question ("What is the meaning of life?"): **~7 tokens**
- **Total Input: ~207 tokens**
- AI response: **~150 tokens** (depends on answer length)

**Cost for GPT-4o**:
- Input: 207 tokens × $2.50/1000 = **\$0.52**
- Output: 150 tokens × $10.00/1000 = **\$1.50**
- **Total: ~\$2.02 per message**

### Is This Inflation?

**No** - this is how OpenAI billing works:
✅ The app is tracking **actual token counts** from OpenAI
✅ OpenAI charges for the **full context** (system prompt + history)
✅ Longer system prompts → higher costs per message

### How to Reduce Costs

1. **Use cheaper models**:
   - GPT-4o: $2.50/$10.00 per 1K tokens
   - GPT-4o-mini: $0.15/$0.60 per 1K tokens (15x cheaper!)

2. **Use Claude or Gemini**:
   - Claude Haiku: $0.25/$1.25 per 1K tokens
   - Gemini Flash: $0.075/$0.30 per 1K tokens (30x cheaper!)

3. **Shorten dialogues**:
   - Each additional message adds previous history to the token count

### Verification

To verify accuracy:
1. Check OpenAI dashboard Usage section
2. Compare token counts shown there with app's "AI Model Usage"
3. They should match (within a few tokens)

### Current App Behavior

✅ **Accurate**: Using actual API token counts, not estimates
✅ **Transparent**: Logs show "(actual)" vs "(estimated)"  
✅ **Correct**: Matches OpenAI billing
⚠️ **Expected**: High cost per message due to detailed system prompts

The costs are real - this is what using GPT-4o with detailed character prompts costs!
