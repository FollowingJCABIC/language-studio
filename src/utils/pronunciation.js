const LANGUAGE_TO_VOICE = {
  fr: "fr-FR",
  it: "it-IT",
};

export const canSpeak = () => {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance !== "undefined"
  );
};

export const speakText = ({ text, language, rate = 0.95, pitch = 1.0 }) => {
  if (!canSpeak()) return false;
  if (!text || !text.trim()) return false;

  const utterance = new window.SpeechSynthesisUtterance(text);
  utterance.lang = LANGUAGE_TO_VOICE[language] ?? language ?? "en-US";
  utterance.rate = rate;
  utterance.pitch = pitch;

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
  return true;
};
