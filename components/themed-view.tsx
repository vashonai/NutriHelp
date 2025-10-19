import { View, type ViewProps } from 'react-native';

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
};

export function ThemedView({ style, lightColor, ...otherProps }: ThemedViewProps) {
  // Always use white background unless lightColor is provided
  const backgroundColor = lightColor || '#FFFFFF';

  return <View style={[{ backgroundColor }, style]} {...otherProps} />;
}
