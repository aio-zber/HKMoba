import React from 'react';
import {
  View, Text, TextInput, KeyboardAvoidingView,
  Platform, ScrollView, TouchableOpacity,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/hooks/useAuth';
import Button from '@/components/common/Button';
import { SafeAreaView } from 'react-native-safe-area-context';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type FormData = z.infer<typeof schema>;

export default function LoginScreen() {
  const { login, isLoading, error } = useAuth();
  const [showPassword, setShowPassword] = React.useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = (data: FormData) => login(data.email, data.password);

  return (
    <View style={{ flex: 1, backgroundColor: '#0F172A' }}>
      {/* Brand hero */}
      <SafeAreaView edges={['top', 'left', 'right']} style={{ backgroundColor: '#0F172A' }}>
        <View style={{ alignItems: 'center', paddingVertical: 40, paddingHorizontal: 24 }}>
          <View style={{
            width: 72, height: 72, backgroundColor: 'rgba(13,148,136,0.15)',
            borderRadius: 20, justifyContent: 'center', alignItems: 'center',
            marginBottom: 16, borderWidth: 1, borderColor: 'rgba(13,148,136,0.3)',
          }}>
            <Text style={{ fontSize: 34, color: '#0D9488' }}>⊞</Text>
          </View>
          <Text style={{ fontSize: 30, fontWeight: '700', color: '#FFFFFF', letterSpacing: -0.5, marginBottom: 4 }}>
            HK Manager
          </Text>
          <Text style={{ fontSize: 14, color: '#94A3B8', letterSpacing: 0.5 }}>
            Hotel Housekeeping Operations
          </Text>
        </View>
      </SafeAreaView>

      {/* Form section */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{
          flex: 1, backgroundColor: '#F8FAFC',
          borderTopLeftRadius: 28, borderTopRightRadius: 28,
        }}>
          <SafeAreaView edges={['bottom']} style={{ flex: 1 }}>
            <ScrollView
              contentContainerStyle={{ padding: 24, paddingTop: 28 }}
              keyboardShouldPersistTaps="handled">

              <Text className="text-[26px] font-bold text-ink tracking-tight mb-1">Welcome back</Text>
              <Text className="text-sm text-ink-sub mb-8">Sign in to your account to continue.</Text>

              {/* Email */}
              <View className="mb-5">
                <Text className="text-[11px] font-semibold text-ink-sub mb-1.5 uppercase tracking-[1px]">
                  Email Address
                </Text>
                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, value, onBlur } }) => (
                    <TextInput
                      className={`border-[1.5px] rounded-2xl p-4 text-base text-ink bg-white ${errors.email ? 'border-danger' : 'border-border-ui'}`}
                      placeholder="you@hotel.com"
                      placeholderTextColor="#94A3B8"
                      autoCapitalize="none"
                      keyboardType="email-address"
                      autoCorrect={false}
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                    />
                  )}
                />
                {errors.email && (
                  <Text className="text-danger text-[12px] mt-1.5">{errors.email.message}</Text>
                )}
              </View>

              {/* Password */}
              <View className="mb-7">
                <Text className="text-[11px] font-semibold text-ink-sub mb-1.5 uppercase tracking-[1px]">
                  Password
                </Text>
                <Controller
                  control={control}
                  name="password"
                  render={({ field: { onChange, value, onBlur } }) => (
                    <View>
                      <TextInput
                        className={`border-[1.5px] rounded-2xl p-4 pr-12 text-base text-ink bg-white ${errors.password ? 'border-danger' : 'border-border-ui'}`}
                        placeholder="••••••••"
                        placeholderTextColor="#94A3B8"
                        secureTextEntry={!showPassword}
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                      />
                      <TouchableOpacity
                        onPress={() => setShowPassword(p => !p)}
                        className="absolute right-4 top-0 bottom-0 justify-center">
                        <Text className="text-sm text-ink-muted">{showPassword ? '○' : '●'}</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                />
                {errors.password && (
                  <Text className="text-danger text-[12px] mt-1.5">{errors.password.message}</Text>
                )}
              </View>

              {/* Server error */}
              {error && (
                <View className="bg-danger-bg rounded-2xl p-4 mb-4">
                  <Text className="text-danger text-sm">{error}</Text>
                </View>
              )}

              <Button
                label="Sign In"
                onPress={handleSubmit(onSubmit)}
                loading={isLoading}
                fullWidth
                size="lg"
                style={{ marginBottom: 20 }}
              />

              {/* Demo credentials */}
              <View className="bg-white rounded-2xl p-4 border border-border-ui">
                <Text className="text-[11px] font-semibold text-ink-sub uppercase tracking-[1px] mb-2">
                  Demo Credentials
                </Text>
                <View className="gap-1">
                  <DemoRow role="Room Attendant" email="ra@hotel.com" />
                  <DemoRow role="Supervisor" email="supervisor@hotel.com" />
                  <DemoRow role="Maintenance" email="maintenance@hotel.com" />
                </View>
                <Text className="text-[11px] text-ink-muted mt-2">Password: password123</Text>
              </View>

            </ScrollView>
          </SafeAreaView>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function DemoRow({ role, email }: { role: string; email: string }) {
  return (
    <View className="flex-row justify-between items-center py-1">
      <Text className="text-[12px] text-ink-sub font-medium">{role}</Text>
      <Text className="text-[12px] text-gold font-medium">{email}</Text>
    </View>
  );
}
