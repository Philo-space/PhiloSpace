import { z } from 'zod';

// Environment validation schema
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(val => parseInt(val, 10)).default('5000'),
  DATABASE_URL: z.string().optional(),
  
  // AI Provider Keys (at least one required)
  OPENAI_API_KEY: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),
  TOGETHER_API_KEY_PAID: z.string().optional(),
  GROQ_API_KEY: z.string().optional(),
  
  // Optional services
  GOOGLE_APPLICATION_CREDENTIALS: z.string().optional(),
  SESSION_SECRET: z.string().optional(),
});

// Validate and export configuration
function validateConfig() {
  try {
    const config = envSchema.parse(process.env);
    
    // Validate that at least one AI provider key is present
    const aiKeys = [
      config.OPENAI_API_KEY,
      config.ANTHROPIC_API_KEY,
      config.TOGETHER_API_KEY_PAID,
      config.GROQ_API_KEY
    ].filter(Boolean);
    
    if (aiKeys.length === 0) {
      console.warn('⚠️  Warning: No AI provider keys found. AI features will be limited.');
    }
    
    return config;
  } catch (error) {
    console.error('❌ Environment validation failed:');
    if (error instanceof z.ZodError) {
      error.errors.forEach(err => {
        console.error(`  - ${err.path.join('.')}: ${err.message}`);
      });
    } else {
      console.error(error);
    }
    process.exit(1);
  }
}

export const config = validateConfig();

// Feature flags based on available configuration
export const features = {
  database: !!config.DATABASE_URL,
  ai: !![
    config.OPENAI_API_KEY,
    config.ANTHROPIC_API_KEY,
    config.TOGETHER_API_KEY_PAID,
    config.GROQ_API_KEY
  ].filter(Boolean).length,
  fileStorage: !!config.GOOGLE_APPLICATION_CREDENTIALS,
  sessions: !!config.SESSION_SECRET,
};

// Log startup configuration (without exposing secrets)
export function logStartupInfo() {
  console.log('\n🌌 Philo Space - Philosophical Inquiry App');
  console.log('==========================================');
  console.log(`📡 Environment: ${config.NODE_ENV}`);
  console.log(`🌐 Port: ${config.PORT}`);
  console.log(`💾 Database: ${features.database ? '✅ Connected' : '❌ Not configured'}`);
  console.log(`🤖 AI Providers: ${features.ai ? '✅ Available' : '❌ Not configured'}`);
  console.log(`📁 File Storage: ${features.fileStorage ? '✅ Enabled' : '❌ Not configured'}`);
  console.log(`🔐 Sessions: ${features.sessions ? '✅ Enabled' : '❌ Using default'}`);
  console.log('==========================================\n');
}