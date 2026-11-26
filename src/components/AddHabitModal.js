import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  ScrollView,
  Keyboard,
  LayoutAnimation,
  Platform,
  UIManager,
} from "react-native";
import { THEME } from "../theme";
import { normalizeFrequency } from "../utils/frequency";
import HabitFormFields from "./HabitFormFields";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function AddHabitModal({ visible, onClose, onAdd }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [time, setTime] = useState("");
  const [frequency, setFrequency] = useState(() => normalizeFrequency(null));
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
    if (Platform.OS === "web" && typeof window !== "undefined" && window.visualViewport) {
      const handleResize = () => {
        const isKeyboardOpen = window.visualViewport.height < window.innerHeight * 0.82;
        setIsKeyboardVisible(isKeyboardOpen);
      };
      window.visualViewport.addEventListener("resize", handleResize);
      removeViewport = () => window.visualViewport.removeEventListener("resize", handleResize);
    }

    return () => {
      showSub.remove();
      hideSub.remove();
      removeViewport();
    };
  }, []);

  const resetForm = () => {
    setName("");
    setDescription("");
    setTime("");
    setFrequency(normalizeFrequency(null));
  };

  const handleWebBlur = () => {
    if (Platform.OS === "web") {
      setTimeout(() => {
        if (!window.visualViewport || window.visualViewport.height >= window.innerHeight * 0.82) {
          setIsKeyboardVisible(false);
        }
      }, 100);
    }
  };

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    Keyboard.dismiss();
    onAdd({
      name: trimmed,
      description: description.trim(),
      time: time.trim(),
      frequency,
    });
    resetForm();
    setIsKeyboardVisible(false);
    onClose();
  };

  const handleCancel = () => {
    Keyboard.dismiss();
    resetForm();
    setIsKeyboardVisible(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={handleCancel}
    >
      <TouchableWithoutFeedback onPress={handleCancel}>
        <View style={styles.overlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={styles.keyboardContainer}
          >
            <TouchableWithoutFeedback>
              <View
                style={[
                  styles.modalCard,
                  isKeyboardVisible && styles.modalCardLifted,
                ]}
              >
                <ScrollView
                  bounces={false}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  <Text style={styles.modalTitle}>+ NEW HABIT</Text>
                  <Text style={styles.modalSubtitle}>
                    Set your habit details and schedule.
                  </Text>

                  <HabitFormFields
                    name={name}
                    onChangeName={setName}
                    description={description}
                    onChangeDescription={setDescription}
                    time={time}
                    onChangeTime={setTime}
                    frequency={frequency}
                    onChangeFrequency={setFrequency}
                    onFocusField={() => setIsKeyboardVisible(true)}
                    onBlurField={handleWebBlur}
                    onSubmitName={handleSubmit}
                    autoFocusName
                  />

                  <View style={styles.buttonRow}>
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={handleCancel}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.cancelText}>CANCEL</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.submitButton,
                        !name.trim() && styles.disabledButton,
                      ]}
                      onPress={handleSubmit}
                      disabled={!name.trim()}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.submitText}>ADD HABIT</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(32, 32, 32, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  keyboardContainer: {
    width: "100%",
    maxWidth: 420,
    alignItems: "center",
  },
  modalCard: {
    width: "100%",
    maxHeight: "85%",
    backgroundColor: THEME.cardBg,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: THEME.cardBorder,
    padding: 20,
    transform: [{ translateY: 0 }],
    ...Platform.select({
      web: {
        transition: "transform 0.25s cubic-bezier(0.2, 0.9, 0.3, 1)",
        boxShadow: "0px 8px 28px rgba(0, 0, 0, 0.35)",
      },
      default: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 10,
      },
    }),
  },
  modalCardLifted: {
    transform: [{ translateY: -85 }],
  },
  modalTitle: {
    fontFamily: THEME.fontFamily,
    fontSize: THEME.type.h5,
    fontWeight: "bold",
    color: THEME.bg,
    letterSpacing: 1,
  },
  modalSubtitle: {
    fontFamily: THEME.fontFamily,
    fontSize: THEME.type.body,
    color: THEME.bg,
    marginTop: 4,
    marginBottom: 16,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 6,
  },
  cancelButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: THEME.bg,
  },
  cancelText: {
    fontFamily: THEME.fontFamily,
    fontSize: THEME.type.body,
    color: THEME.text,
    fontWeight: "bold",
  },
  submitButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: THEME.accent,
  },
  disabledButton: {
    opacity: 0.4,
  },
  submitText: {
    fontFamily: THEME.fontFamily,
    fontSize: THEME.type.body,
    fontWeight: "bold",
    color: THEME.bg,
  },
});
