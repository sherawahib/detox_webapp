import { useEffect, useRef } from "react";
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

type Props = {
  style?: StyleProp<ViewStyle>;
};

const poster = require("@/assets/welcome-bg.png");

/**
 * Web preview: HTML5 video when available, image fallback otherwise.
 * Native uses expo-video (WelcomeVideoBackground.tsx).
 */
export function WelcomeVideoBackground({ style }: Props) {
  const hostRef = useRef<View>(null);

  useEffect(() => {
    if (typeof document === "undefined") return;

    const host = hostRef.current as unknown as HTMLElement | null;
    if (!host) return;

    const video = document.createElement("video");
    video.src = "https://assets.mixkit.co/videos/51500/51500-720.mp4";
    video.autoplay = true;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute("playsinline", "true");
    video.setAttribute("webkit-playsinline", "true");
    video.poster = typeof poster === "object" && poster?.uri ? poster.uri : "";
    Object.assign(video.style, {
      position: "absolute",
      inset: "0",
      width: "100%",
      height: "100%",
      objectFit: "cover",
      zIndex: "0",
    });

    host.appendChild(video);
    void video.play().catch(() => {
      /* autoplay blocked — poster/image still shows */
    });

    return () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
      video.remove();
    };
  }, []);

  return (
    <View ref={hostRef} style={[styles.wrap, style]} pointerEvents="none">
      <Image source={poster} style={styles.image} resizeMode="cover" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#0c4a6e",
    overflow: "hidden",
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
});
