import { Redirect } from "expo-router";

import { useEffect, useMemo } from "react";

import { ActivityIndicator, Image, Platform, StyleSheet, View } from "react-native";

import { LinearGradient } from "expo-linear-gradient";

import { useTheme } from "@/hooks/useTheme";

import { useAuth } from "@/lib/auth-store";

import type { ThemeColors } from "@/constants/theme";

import { spacing } from "@/constants/theme";



export default function Index() {

  const { colors } = useTheme();

  const styles = useMemo(() => createStyles(colors), [colors]);

  const splashGradient = useMemo(

    () => colors.screenGradient.slice(0, 3) as [string, string, string],

    [colors],

  );

  const restore = useAuth((s) => s.restore);

  const loading = useAuth((s) => s.loading);



  useEffect(() => {
    void restore();
    const maxWait = Platform.OS === "web" ? 4000 : 10000;
    const safety = setTimeout(() => {
      if (useAuth.getState().loading) {
        useAuth.setState({ loading: false });
      }
    }, maxWait);
    return () => clearTimeout(safety);
  }, [restore]);



  if (loading) {

    return (

      <View style={styles.root}>

        <LinearGradient colors={splashGradient} style={StyleSheet.absoluteFill} />

        <LinearGradient

          colors={colors.surfaceGradient}

          start={{ x: 0, y: 0 }}

          end={{ x: 1, y: 1 }}

          style={[styles.logoWrap, { borderColor: colors.borderLight }]}

        >

          <Image

            source={require("@/assets/health-challenge-logo.png")}

            style={styles.logo}

            resizeMode="contain"

          />

        </LinearGradient>

        <ActivityIndicator size="large" color={colors.teal} style={styles.spinner} />

      </View>

    );

  }



  return <Redirect href="/intro" />;

}



function createStyles(colors: ThemeColors) {

  return StyleSheet.create({

    root: {

      flex: 1,

      justifyContent: "center",

      alignItems: "center",

      backgroundColor: colors.background,

    },

    logoWrap: {

      padding: 10,

      borderRadius: 22,

      borderWidth: 1,

      marginBottom: spacing.md,

    },

    logo: { width: 88, height: 88 },

    spinner: { marginTop: spacing.xl },

  });

}


