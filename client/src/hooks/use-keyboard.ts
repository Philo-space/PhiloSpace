// Hook to handle mobile keyboard visibility and height
import { useState, useEffect, useCallback, useRef } from 'react';
import { Keyboard } from '@capacitor/keyboard';
import { Capacitor } from '@capacitor/core';
import { devLog } from '@/lib/logger';

interface KeyboardState {
    isVisible: boolean;
    keyboardHeight: number;
}

export function useKeyboard() {
    const [keyboardState, setKeyboardState] = useState<KeyboardState>({
        isVisible: false,
        keyboardHeight: 0
    });
    const initialViewportHeight = useRef<number>(0);

    useEffect(() => {
        // Store initial viewport height on mount (before keyboard opens)
        initialViewportHeight.current = window.innerHeight;

        // Only set up Capacitor listeners if running in native platform
        if (Capacitor.isNativePlatform()) {
            const setupKeyboardListeners = async () => {
                try {
                    // With KeyboardResize.Body, we still track keyboard state for scroll behavior
                    // Listen for keyboard show - use both events for better compatibility
                    const showListener = await Keyboard.addListener('keyboardWillShow', (info) => {
                        devLog('[Keyboard] Will show:', info.keyboardHeight);
                        setKeyboardState({
                            isVisible: true,
                            keyboardHeight: info.keyboardHeight
                        });
                    });

                    // Also listen for keyboardDidShow as fallback
                    const didShowListener = await Keyboard.addListener('keyboardDidShow', (info) => {
                        devLog('[Keyboard] Did show:', info.keyboardHeight);
                        setKeyboardState({
                            isVisible: true,
                            keyboardHeight: info.keyboardHeight
                        });
                    });

                    // Listen for keyboard hide
                    const hideListener = await Keyboard.addListener('keyboardWillHide', () => {
                        devLog('[Keyboard] Will hide');
                        setKeyboardState({
                            isVisible: false,
                            keyboardHeight: 0
                        });
                    });

                    // Also listen for keyboardDidHide as fallback
                    const didHideListener = await Keyboard.addListener('keyboardDidHide', () => {
                        devLog('[Keyboard] Did hide');
                        setKeyboardState({
                            isVisible: false,
                            keyboardHeight: 0
                        });
                    });

                    return () => {
                        showListener.remove();
                        didShowListener.remove();
                        hideListener.remove();
                        didHideListener.remove();
                    };
                } catch (error) {
                    devLog('[Keyboard] Plugin not available:', error);
                    return () => { };
                }
            };

            const cleanup = setupKeyboardListeners();

            return () => {
                cleanup.then(cleanupFn => cleanupFn?.());
            };
        }

        // Web fallback: use visualViewport API combined with focus detection
        const handleViewportChange = () => {
            if (!window.visualViewport) {
                // Fallback for browsers without visualViewport
                const currentHeight = window.innerHeight;
                const heightDiff = initialViewportHeight.current - currentHeight;

                if (heightDiff > 150) {
                    setKeyboardState({
                        isVisible: true,
                        keyboardHeight: heightDiff
                    });
                } else {
                    setKeyboardState({
                        isVisible: false,
                        keyboardHeight: 0
                    });
                }
                return;
            }

            const currentHeight = window.visualViewport.height;
            const heightDiff = initialViewportHeight.current - currentHeight;

            // If viewport shrunk by more than 100px, keyboard is likely open
            // Lowered threshold for better detection on smaller devices
            if (heightDiff > 100) {
                setKeyboardState({
                    isVisible: true,
                    keyboardHeight: heightDiff
                });
            } else {
                setKeyboardState({
                    isVisible: false,
                    keyboardHeight: 0
                });
            }
        };

        // Track focus on input elements for better detection
        const handleFocusIn = (e: FocusEvent) => {
            const target = e.target as HTMLElement;
            if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
                // On mobile, give time for keyboard to appear then check viewport
                // Use multiple timeouts to catch keyboard at different stages
                setTimeout(() => {
                    const checkHeight = () => {
                        const viewport = window.visualViewport;
                        const currentHeight = viewport ? viewport.height : window.innerHeight;
                        const heightDiff = initialViewportHeight.current - currentHeight;
                        if (heightDiff > 100) {
                            setKeyboardState({
                                isVisible: true,
                                keyboardHeight: heightDiff
                            });
                        }
                    };
                    checkHeight();
                    // Check again after a longer delay for slower devices
                    setTimeout(checkHeight, 200);
                }, 100);
            }
        };

        const handleFocusOut = (e: FocusEvent) => {
            const relatedTarget = e.relatedTarget as HTMLElement | null;
            // Only hide if not focusing another input
            if (!relatedTarget ||
                (relatedTarget.tagName !== 'INPUT' &&
                    relatedTarget.tagName !== 'TEXTAREA' &&
                    !relatedTarget.isContentEditable)) {
                setTimeout(() => {
                    setKeyboardState({
                        isVisible: false,
                        keyboardHeight: 0
                    });
                }, 100);
            }
        };

        // Update initial height on orientation change
        const handleOrientationChange = () => {
            setTimeout(() => {
                initialViewportHeight.current = window.innerHeight;
            }, 500);
        };

        if (window.visualViewport) {
            window.visualViewport.addEventListener('resize', handleViewportChange);
            window.visualViewport.addEventListener('scroll', handleViewportChange);
        }

        document.addEventListener('focusin', handleFocusIn);
        document.addEventListener('focusout', handleFocusOut);
        window.addEventListener('orientationchange', handleOrientationChange);
        window.addEventListener('resize', handleOrientationChange);

        return () => {
            if (window.visualViewport) {
                window.visualViewport.removeEventListener('resize', handleViewportChange);
                window.visualViewport.removeEventListener('scroll', handleViewportChange);
            }
            document.removeEventListener('focusin', handleFocusIn);
            document.removeEventListener('focusout', handleFocusOut);
            window.removeEventListener('orientationchange', handleOrientationChange);
            window.removeEventListener('resize', handleOrientationChange);
        };
    }, []);

    const scrollToInput = useCallback((inputRef: React.RefObject<HTMLElement>) => {
        if (inputRef.current && keyboardState.isVisible) {
            setTimeout(() => {
                inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 100);
        }
    }, [keyboardState.isVisible]);

    return {
        ...keyboardState,
        scrollToInput
    };
}

export default useKeyboard;
