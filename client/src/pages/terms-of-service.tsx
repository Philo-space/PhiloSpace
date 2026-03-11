import { motion } from "framer-motion";
import { ArrowLeft, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export default function TermsOfService() {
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
                    <FileText className="w-5 h-5 text-cosmic-cyan" />
                    <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-terms">
                        Terms of Service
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
                                Welcome to Philo Space ("the App"), an open-source philosophical dialogue and journaling application. By downloading, installing, or using the App, you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, please do not use the App.
                            </p>
                            <p className="text-soft-white/80 leading-relaxed">
                                Philo Space is developed and maintained by an independent developer based in Mongolia and is distributed under the GNU General Public License (GPL).
                            </p>
                        </section>

                        {/* Section 2 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">2. Eligibility</h2>
                            <p className="text-soft-white/80 leading-relaxed">
                                <strong className="text-soft-white">You must be at least 18 years of age to use this App.</strong> By using Philo Space, you represent and warrant that you are at least 18 years old. If you are under 18, you are not permitted to use this App.
                            </p>
                        </section>

                        {/* Section 3 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">3. Description of Service</h2>
                            <p className="text-soft-white/80 leading-relaxed">Philo Space provides:</p>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-2 ml-4">
                                <li>AI-powered philosophical dialogues with simulated personas of historical philosophers and thinkers</li>
                                <li>A personal journal for philosophical reflections</li>
                                <li>Local storage of your dialogues and notes on your device</li>
                            </ul>
                            <p className="text-soft-white/80 leading-relaxed">
                                <strong className="text-soft-white">Important:</strong> Philo Space does NOT provide AI services directly. The App operates on a "Bring Your Own Key" (BYOK) model, meaning users must provide their own API keys from third-party AI providers (such as Anthropic, OpenAI, Google, Grok, or others) to enable AI-powered features.
                            </p>
                        </section>

                        {/* Section 4 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">4. Open Source License</h2>
                            <p className="text-soft-white/80 leading-relaxed">
                                The source code of Philo Space is released under the <strong className="text-soft-white">GNU General Public License (GPL)</strong>. This means:
                            </p>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-2 ml-4">
                                <li>You are free to use, modify, and distribute the software</li>
                                <li>Any modifications must also be released under the GPL</li>
                                <li>The source code is available at the project's GitHub repository</li>
                            </ul>
                            <p className="text-soft-white/80 leading-relaxed">
                                These Terms of Service govern your use of the App as a service and are separate from the GPL software license.
                            </p>
                        </section>

                        {/* Section 5 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">5. Bring Your Own Key (BYOK) Model</h2>

                            <h3 className="text-lg font-semibold text-soft-white">5.1 User Responsibility for API Keys</h3>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-2 ml-4">
                                <li>You are solely responsible for obtaining, managing, and securing your own API keys from third-party AI providers</li>
                                <li>You are responsible for all costs and charges incurred through your use of third-party AI services</li>
                                <li>You must comply with the terms of service of your chosen AI provider(s)</li>
                            </ul>

                            <h3 className="text-lg font-semibold text-soft-white">5.2 Third-Party Services</h3>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-2 ml-4">
                                <li>Philo Space acts as an interface to third-party AI services but is not affiliated with or endorsed by these providers</li>
                                <li>We have no control over and assume no responsibility for the content, privacy policies, or practices of any third-party AI services</li>
                                <li>Your use of third-party AI services is at your own risk and subject to their respective terms and conditions</li>
                            </ul>

                            <h3 className="text-lg font-semibold text-soft-white">5.3 API Costs and Budget Features</h3>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-2 ml-4">
                                <li>The App includes optional budget tracking features to help estimate API usage costs</li>
                                <li><strong className="text-yellow-400">These estimates are approximations only and may not reflect actual charges from your AI provider</strong></li>
                                <li>You are solely responsible for monitoring your actual API usage and costs directly with your provider</li>
                                <li>Philo Space is not liable for any discrepancies between estimated and actual costs</li>
                            </ul>
                        </section>

                        {/* Section 6 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">6. AI-Generated Content Disclaimer</h2>

                            <h3 className="text-lg font-semibold text-soft-white">6.1 Nature of AI Responses</h3>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-2 ml-4">
                                <li>AI responses are generated by third-party large language models, not by Philo Space</li>
                                <li>The philosopher personas are <strong className="text-soft-white">simulated representations</strong> and do not represent the actual views or teachings of historical figures</li>
                                <li>AI-generated content may be inaccurate, incomplete, biased, or inappropriate</li>
                            </ul>

                            <h3 className="text-lg font-semibold text-soft-white">6.2 No Professional Advice</h3>
                            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                                <p className="text-red-400 font-semibold">Philo Space is NOT a substitute for professional advice.</p>
                                <p className="text-soft-white/80 mt-2">The App does not provide:</p>
                                <ul className="list-disc list-inside text-soft-white/80 space-y-1 ml-4 mt-2">
                                    <li>Medical or health advice</li>
                                    <li>Mental health or psychological counseling</li>
                                    <li>Legal advice</li>
                                    <li>Financial advice</li>
                                    <li>Any other professional services</li>
                                </ul>
                                <p className="text-soft-white/80 mt-2">If you are experiencing mental health issues, please seek help from a qualified professional.</p>
                            </div>
                        </section>

                        {/* Section 7 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">7. Data and Privacy</h2>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-2 ml-4">
                                <li>All user data (dialogues, journal entries, settings) is stored <strong className="text-green-400">locally on your device only</strong></li>
                                <li>Philo Space does not collect, store, or transmit your personal data to any servers owned or operated by Philo Space</li>
                                <li>When you use AI features, your conversation data is sent to your chosen third-party AI provider</li>
                                <li>You can delete all stored data at any time through the App's settings</li>
                            </ul>
                            <p className="text-soft-white/80 leading-relaxed">
                                For more details, please refer to our <strong className="text-cosmic-cyan">Privacy Policy</strong>.
                            </p>
                        </section>

                        {/* Section 8 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">8. User Conduct</h2>
                            <p className="text-soft-white/80 leading-relaxed">You agree not to use Philo Space to:</p>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-2 ml-4">
                                <li>Generate content that is illegal, harmful, threatening, abusive, harassing, defamatory, or otherwise objectionable</li>
                                <li>Violate any applicable laws or regulations</li>
                                <li>Infringe upon the rights of others</li>
                                <li>Attempt to gain unauthorized access to any systems or networks</li>
                                <li>Interfere with or disrupt the App or servers connected to it</li>
                            </ul>
                        </section>

                        {/* Section 9 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">9. Disclaimer of Warranties</h2>
                            <div className="bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-lg p-4">
                                <p className="text-soft-white font-semibold">THE APP IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED.</p>
                                <p className="text-soft-white/80 mt-2">We do not warrant that:</p>
                                <ul className="list-disc list-inside text-soft-white/80 space-y-1 ml-4 mt-2">
                                    <li>The App will be uninterrupted, secure, or error-free</li>
                                    <li>The results obtained from the App will be accurate or reliable</li>
                                    <li>Any defects in the App will be corrected</li>
                                    <li>The App will meet your specific requirements</li>
                                </ul>
                            </div>
                        </section>

                        {/* Section 10 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">10. Limitation of Liability</h2>
                            <p className="text-soft-white/80 leading-relaxed">
                                <strong className="text-soft-white">TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, PHILO SPACE AND ITS DEVELOPER SHALL NOT BE LIABLE FOR:</strong>
                            </p>
                            <ul className="list-disc list-inside text-soft-white/80 space-y-2 ml-4">
                                <li>Any indirect, incidental, special, consequential, or punitive damages</li>
                                <li>Any loss of data, profits, or business opportunities</li>
                                <li>Any damages arising from your use of third-party AI services</li>
                                <li>Any damages arising from reliance on AI-generated content</li>
                                <li>Any costs incurred through third-party API usage</li>
                            </ul>
                        </section>

                        {/* Section 11 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">11. Modifications to Terms</h2>
                            <p className="text-soft-white/80 leading-relaxed">
                                We reserve the right to modify these Terms at any time. Changes will be effective upon posting the updated Terms within the App or repository. Your continued use of the App after any changes constitutes acceptance of the new Terms.
                            </p>
                        </section>

                        {/* Section 12 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">12. Governing Law</h2>
                            <p className="text-soft-white/80 leading-relaxed">
                                These Terms shall be governed by and construed in accordance with the laws of <strong className="text-soft-white">Mongolia</strong>, without regard to its conflict of law provisions. Any disputes arising from these Terms or your use of the App shall be subject to the exclusive jurisdiction of the courts of Mongolia.
                            </p>
                        </section>

                        {/* Section 13 */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-cosmic-cyan">13. Contact Information</h2>
                            <p className="text-soft-white/80 leading-relaxed">
                                For questions about these Terms, please contact us through GitHub Issues on the project repository.
                            </p>
                        </section>

                        {/* Acknowledgment */}
                        <section className="space-y-4 border-t border-cosmic-blue/30 pt-6 mt-8">
                            <p className="text-soft-white/80 leading-relaxed text-center">
                                By using Philo Space, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.
                            </p>
                        </section>
                    </div>
                </motion.div>
            </main>
        </div>
    );
}
