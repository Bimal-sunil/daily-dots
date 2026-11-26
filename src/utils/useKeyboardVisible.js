import { useState, useEffect, useCallback } from "react";
import { Keyboard, LayoutAnimation, Platform, UIManager } from "react-native";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/**
 * Tracks mobile/web virtual keyboard visibility so modals can lift smoothly
 * only when the keyboard is open.
 */
export function useKeyboardVisible() {
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => {
        if (Platform.OS !== "web") {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
          setIsKeyboardVisible(true);
        }
      }
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        if (Platform.OS !== "web") {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
          setIsKeyboardVisible(false);
        }
      }
    );

    let removeViewport = () => {};
    if (
      Platform.OS === "web" &&
      typeof window !== "undefined" &&
      window.visualViewport
    ) {
      const handleResize = () => {
        const isOpen = window.visualViewport.height < window.innerHeight * 0.82;
        setIsKeyboardVisible(isOpen);
      };
      window.visualViewport.addEventListener("resize", handleResize);
      removeViewport = () =>
        window.visualViewport.removeEventListener("resize", handleResize);
    }

    return () => {
      showSub.remove();
      hideSub.remove();
      removeViewport();
    };
  }, []);

  const handleFocus = useCallback(() => setIsKeyboardVisible(true), []);

  const handleBlur = useCallback(() => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      setTimeout(() => {
        if (
          !window.visualViewport ||
          window.visualViewport.height >= window.innerHeight * 0.82
        ) {
          setIsKeyboardVisible(false);
        }
      }, 100);
    }
  }, []);

  const resetKeyboard = useCallback(() => {
    Keyboard.dismiss();
    setIsKeyboardVisible(false);
  }, []);

  return { isKeyboardVisible, handleFocus, handleBlur, resetKeyboard };
}
