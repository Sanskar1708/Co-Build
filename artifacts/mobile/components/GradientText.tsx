import React from "react";
import { Text, TextStyle, View } from "react-native";
import Colors from "@/constants/colors";

interface GradientTextProps {
  text: string;
  style?: TextStyle;
  gradient?: readonly [string, string];
}

export function GradientText({ text, style, gradient }: GradientTextProps) {
  return (
    <Text
      style={[
        {
          color: gradient ? gradient[0] : Colors.dark.primaryBlueBright,
          fontFamily: "Inter_700Bold",
        },
        style,
      ]}
    >
      {text}
    </Text>
  );
}
