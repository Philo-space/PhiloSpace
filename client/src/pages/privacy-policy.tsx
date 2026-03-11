import { motion } from "framer-motion";
import { ArrowLeft, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export default function PrivacyPolicy() {
    const [, setLocation] = useLocation();

    const handleBack = () => {
        setLocation("/profile");
    };

    return (
        <div className="min-h-screen cosmic-bg flex flex-col">
            {/* Header */}
            <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30">
                <Button
                    variant="ghost"
                    onClick={handleBack}
                    className="flex items-center text-cosmic-cyan hover:text-cosmic-teal transition-colors"
                    data-testid="button-back"
                >
                    <ArrowLeft className="w-5 h-5" />
                </Button>
                <div className="flex items-center space-x-2">
                    <Shield className="w-5 h-5 text-cosmic-cyan" />
                    <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-privacy-policy">
                        Privacy Policy
                    </h1>
                </div>
                <div className="w-10"></div>
            </header>

            {/* Content */}
            <main className="flex-1 p-6 pb-24 overflow-y-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="max-w-3xl mx-auto"
                >
                    <div className="prose prose-invert prose-cyan max-w-none space-y-6">
                        {/* Last Updated */}
                        <p className="text-cosmic-cyan/70 text-sm">Last Updated: December 11, 2024</p>

                        {/* Section 1 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">1. Introduction</h2>
                            <p className="text-soft-white/80 leading-relaxed">
                                This Privacy Policy explains how Philo Space ("the App", "we", "our", or "us") handles information when you use our application. Philo Space is an open-source philosophical dialogue and journaling application developed by an independent developer based in Mongolia.
                            </p>
                            <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                                <p className="text-green-400 font-semibold">Our core principle: Your data stays on your device.</p>
                                <p className="text-soft-white/80 mt-2">
                                    We are committed to protecting your privacy by not collecting, storing, or processing your personal data on external servers.
                                </p>
                            </div>
                        </section>

                        {/* Section 2 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">2. Information We Do NOT Collect</h2>
                            <p className="text-soft-white/80 leading-relaxed">
                                Philo Space does <strong className="text-green-400">NOT</strong> collect, store, or transmit to our servers:
                            </p>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-2 ml-4">
                                <li>Personal identification information (name, email, phone number)</li>
                                <li>Location data</li>
                                <li>Device identifiers or fingerprints</li>
                                <li>Usage analytics or behavioral data</li>
                                <li>Crash reports (unless you explicitly enable this feature)</li>
                                <li>Cookies or tracking pixels</li>
                                <li>Any content from your dialogues or journal entries</li>
                            </ul>
                            <p className="text-soft-white/80 leading-relaxed font-semibold">
                                We have no servers that store your data. We do not have access to your conversations, notes, or any personal information.
                            </p>
                        </section>

                        {/* Section 3 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">3. Information Stored Locally on Your Device</h2>
                            <p className="text-soft-white/80 leading-relaxed">
                                The App stores the following information <strong className="text-green-400">locally on your device only</strong>:
                            </p>

                            <h3 className="text-lg font-semibold text-soft-white">3.1 Dialogue History</h3>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-1 ml-4">
                                <li>Conversations with AI-simulated philosophers</li>
                                <li>Message content and timestamps</li>
                                <li>Philosopher/thinker associations</li>
                            </ul>

                            <h3 className="text-lg font-semibold text-soft-white">3.2 Journal Entries</h3>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-1 ml-4">
                                <li>Personal notes and reflections you create</li>
                                <li>Timestamps and any associated metadata</li>
                            </ul>

                            <h3 className="text-lg font-semibold text-soft-white">3.3 App Settings</h3>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-1 ml-4">
                                <li>Your preferences (appearance, privacy settings)</li>
                                <li>BYOK (Bring Your Own Key) configuration</li>
                                <li>Budget and usage tracking data</li>
                            </ul>

                            <h3 className="text-lg font-semibold text-soft-white">3.4 API Keys (BYOK)</h3>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-1 ml-4">
                                <li>Your third-party AI provider API keys are stored locally</li>
                                <li>Keys are stored in your browser's localStorage or app storage</li>
                                <li><strong className="text-green-400">We never transmit your API keys to our servers (we have none)</strong></li>
                            </ul>
                        </section>

                        {/* Section 4 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">4. Third-Party Services</h2>

                            <h3 className="text-lg font-semibold text-soft-white">4.1 AI Providers (BYOK Model)</h3>
                            <p className="text-soft-white/80 leading-relaxed">
                                When you use AI-powered features, your data is transmitted directly to your chosen third-party AI provider. <strong className="text-yellow-400">This is the only time your conversation data leaves your device.</strong>
                            </p>
                            <p className="text-soft-white/80 leading-relaxed">Supported providers include:</p>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-1 ml-4">
                                <li><strong>Anthropic</strong> (Claude)</li>
                                <li><strong>OpenAI</strong> (GPT)</li>
                                <li><strong>Google</strong> (Gemini)</li>
                                <li><strong>xAI</strong> (Grok)</li>
                                <li><strong>Together AI</strong> (Llama)</li>
                                <li>Custom providers you configure</li>
                            </ul>

                            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mt-4">
                                <p className="text-yellow-400 font-semibold">Important:</p>
                                <ul className="list-disc list-inside text-soft-white/80 space-y-1 ml-4 mt-2">
                                    <li>We have no control over how these third-party providers handle your data</li>
                                    <li>You are responsible for reviewing and accepting their privacy policies</li>
                                    <li>Your conversations may be used by these providers according to their terms</li>
                                    <li>We recommend reviewing the data retention policies of your chosen provider</li>
                                </ul>
                            </div>

                            <h3 className="text-lg font-semibold text-soft-white mt-4">4.2 App Distribution Platforms</h3>
                            <p className="text-soft-white/80 leading-relaxed">
                                If you download Philo Space from Google Play Store, F-Droid, or GitHub, those platforms have their own privacy policies for downloads. The App itself does not share data with these platforms during use.
                            </p>
                        </section>

                        {/* Section 5 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">5. Data You Control</h2>

                            <h3 className="text-lg font-semibold text-soft-white">5.1 Your Rights</h3>
                            <p className="text-soft-white/80 leading-relaxed">You have complete control over your data:</p>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-1 ml-4">
                                <li><strong>Access:</strong> All your data is stored on your device and accessible through the App</li>
                                <li><strong>Delete:</strong> You can delete individual dialogues, journal entries, or all data at any time</li>
                                <li><strong>Export:</strong> You can export your dialogues as PDF or text documents</li>
                                <li><strong>Portability:</strong> Your data is stored in standard formats on your device</li>
                            </ul>

                            <h3 className="text-lg font-semibold text-soft-white mt-4">5.2 Data Deletion</h3>
                            <p className="text-soft-white/80 leading-relaxed">To delete your data:</p>
                            <ol className="list-decimal list-inside text-soft-white/80 space-y-1 ml-4">
                                <li>Open the App</li>
                                <li>Go to Profile → Privacy & Security</li>
                                <li>Use "Clear All Data" to permanently delete all stored information</li>
                            </ol>
                            <p className="text-soft-white/80 leading-relaxed mt-2">
                                Alternatively, uninstalling the App will remove all locally stored data.
                            </p>

                            <h3 className="text-lg font-semibold text-soft-white mt-4">5.3 Data Retention Settings</h3>
                            <p className="text-soft-white/80 leading-relaxed">The App offers three data retention options:</p>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-1 ml-4">
                                <li><strong>Keep until manually deleted:</strong> Data persists in local storage</li>
                                <li><strong>Delete when browser closes:</strong> Data stored in session storage only</li>
                                <li><strong>Don't store any data:</strong> No data retention (ephemeral use)</li>
                            </ul>
                        </section>

                        {/* Section 6 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">6. Children's Privacy</h2>
                            <p className="text-soft-white/80 leading-relaxed">
                                Philo Space is intended for users <strong className="text-soft-white">18 years of age and older</strong>. We do not knowingly collect or store information from anyone under 18 years of age. If you are under 18, please do not use this App.
                            </p>
                        </section>

                        {/* Section 7 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">7. Security</h2>

                            <h3 className="text-lg font-semibold text-soft-white">7.1 Local Security</h3>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-1 ml-4">
                                <li>Your data is stored using your browser's or device's standard storage mechanisms</li>
                                <li>Security depends on your device's security measures (password, biometrics, encryption)</li>
                                <li>We recommend keeping your device secure with a strong passcode</li>
                            </ul>

                            <h3 className="text-lg font-semibold text-soft-white mt-4">7.2 API Key Security</h3>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-1 ml-4">
                                <li>Your API keys are stored locally and never transmitted to our servers</li>
                                <li>We mask API keys in the interface for visual security</li>
                                <li>You are responsible for keeping your device secure to protect your API keys</li>
                            </ul>

                            <h3 className="text-lg font-semibold text-soft-white mt-4">7.3 Transmission Security</h3>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-1 ml-4">
                                <li>Communications with third-party AI providers use HTTPS encryption</li>
                                <li>We do not intercept or store data in transit</li>
                            </ul>
                        </section>

                        {/* Section 8 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">8. International Users</h2>
                            <p className="text-soft-white/80 leading-relaxed">Philo Space can be used worldwide. However:</p>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-1 ml-4">
                                <li>The App is developed and maintained from Mongolia</li>
                                <li>Third-party AI providers may process data in various countries</li>
                                <li>You are responsible for compliance with your local privacy laws when using third-party services</li>
                            </ul>

                            <h3 className="text-lg font-semibold text-soft-white mt-4">GDPR (European Users)</h3>
                            <p className="text-soft-white/80 leading-relaxed">
                                Since we do not collect personal data, most GDPR requirements do not apply to us directly. However, data sent to third-party AI providers may be subject to GDPR.
                            </p>

                            <h3 className="text-lg font-semibold text-soft-white mt-4">CCPA (California Users)</h3>
                            <p className="text-soft-white/80 leading-relaxed">
                                We do not sell personal information as we do not collect it.
                            </p>
                        </section>

                        {/* Section 9 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">9. Open Source Transparency</h2>
                            <p className="text-soft-white/80 leading-relaxed">
                                Philo Space is open-source software under the GPL license. This means:
                            </p>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-1 ml-4">
                                <li>You can review our source code to verify our privacy practices</li>
                                <li>Our code is available on GitHub for public scrutiny</li>
                                <li>We have nothing to hide - transparency is our commitment</li>
                            </ul>
                        </section>

                        {/* Section 10 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">10. Optional Features</h2>

                            <h3 className="text-lg font-semibold text-soft-white">10.1 Analytics (Disabled by Default)</h3>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-1 ml-4">
                                <li>Anonymous usage analytics are <strong className="text-green-400">disabled by default</strong></li>
                                <li>If enabled, only non-identifying usage patterns would be collected</li>
                                <li>You can control this in Privacy & Security settings</li>
                            </ul>

                            <h3 className="text-lg font-semibold text-soft-white mt-4">10.2 Crash Reporting (Disabled by Default)</h3>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-1 ml-4">
                                <li>Crash reporting is <strong className="text-green-400">disabled by default</strong></li>
                                <li>If enabled, only technical crash data would be sent (no personal content)</li>
                                <li>You can control this in Privacy & Security settings</li>
                            </ul>
                        </section>

                        {/* Section 11 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">11. Changes to This Privacy Policy</h2>
                            <p className="text-soft-white/80 leading-relaxed">
                                We may update this Privacy Policy from time to time. Changes will be posted in the App and repository with an updated "Last Updated" date. Your continued use of the App after changes constitutes acceptance of the updated Privacy Policy.
                            </p>
                        </section>

                        {/* Section 12 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">12. Contact Us</h2>
                            <p className="text-soft-white/80 leading-relaxed">
                                If you have questions about this Privacy Policy or our privacy practices, please contact us through GitHub Issues on the project repository.
                            </p>
                        </section>

                        {/* Summary Table */}
                        <section className="space-y-4 border-t border-cosmic-blue/30 pt-6 mt-8">
                            <h2 className="text-xl font-bold text-cosmic-cyan">Summary</h2>
                            <div className="bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-lg overflow-hidden">
                                <table className="w-full text-sm">
                                    <tbody>
                                        <tr className="border-b border-cosmic-blue/30">
                                            <td className="p-3 text-soft-white/70">Do we collect your personal data?</td>
                                            <td className="p-3 text-green-400 font-semibold">No</td>
                                        </tr>
                                        <tr className="border-b border-cosmic-blue/30">
                                            <td className="p-3 text-soft-white/70">Do we have servers storing your data?</td>
                                            <td className="p-3 text-green-400 font-semibold">No</td>
                                        </tr>
                                        <tr className="border-b border-cosmic-blue/30">
                                            <td className="p-3 text-soft-white/70">Do we track your usage?</td>
                                            <td className="p-3 text-green-400 font-semibold">No (unless you enable it)</td>
                                        </tr>
                                        <tr className="border-b border-cosmic-blue/30">
                                            <td className="p-3 text-soft-white/70">Do we sell your data?</td>
                                            <td className="p-3 text-green-400 font-semibold">No</td>
                                        </tr>
                                        <tr className="border-b border-cosmic-blue/30">
                                            <td className="p-3 text-soft-white/70">Can you delete your data?</td>
                                            <td className="p-3 text-green-400 font-semibold">Yes, completely</td>
                                        </tr>
                                        <tr className="border-b border-cosmic-blue/30">
                                            <td className="p-3 text-soft-white/70">Is the code open source?</td>
                                            <td className="p-3 text-green-400 font-semibold">Yes, under GPL</td>
                                        </tr>
                                        <tr className="border-b border-cosmic-blue/30">
                                            <td className="p-3 text-soft-white/70">Where is your data stored?</td>
                                            <td className="p-3 text-green-400 font-semibold">Only on your device</td>
                                        </tr>
                                        <tr>
                                            <td className="p-3 text-soft-white/70">Who sees your conversations?</td>
                                            <td className="p-3 text-green-400 font-semibold">Only you and your chosen AI provider</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </div>
                </motion.div>
            </main>
        </div>
    );
}
