import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, ScrollView } from 'react-native';
import Button from './Button';

interface Props {
  children: ReactNode;
  fallbackLabel?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View className="flex-1 bg-cream justify-center p-6">
          <View className="bg-white rounded-xl p-6 border border-danger-bg">
            <Text className="text-[22px] font-bold text-danger mb-2">Something went wrong</Text>
            <Text className="text-base text-ink-sub mb-5">
              {this.props.fallbackLabel ?? 'An unexpected error occurred in this section.'}
            </Text>
            <ScrollView className="bg-danger-bg rounded-lg p-3 max-h-[120px] mb-6">
              <Text className="text-[11px] text-danger font-mono">{this.state.error?.message}</Text>
            </ScrollView>
            <Button label="Try Again" onPress={this.handleReset} fullWidth />
          </View>
        </View>
      );
    }
    return this.props.children;
  }
}
