import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/store';
import { RootState } from '@/store/rootReducer';
import { createMaintenanceRequestThunk } from '@/store/slices/maintenanceSlice';
import { abandonTaskThunk } from '@/store/slices/tasksSlice';
import { RAStackParamList } from '@/navigation/types';
import Button from '@/components/common/Button';

type Route = RouteProp<RAStackParamList, 'DefectReport'>;

const CATEGORIES = [
  'Plumbing',
  'Electrical',
  'HVAC / A/C',
  'Furniture',
  'Flooring',
  'Walls / Paint',
  'Bathroom',
  'TV / Electronics',
  'Windows / Doors',
  'Other',
];

export default function DefectReportScreen() {
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const dispatch = useDispatch<AppDispatch>();
  const { roomId, taskId } = route.params;
  const { isSubmitting } = useSelector((state: RootState) => state.maintenance);
  const isUpdating = useSelector((state: RootState) => state.tasks.isUpdating);
  const userId = useSelector((state: RootState) => state.auth.user?.id ?? '');

  const [category, setCategory] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [preventsClean, setPreventsClean] = useState(false);

  const isBusy = isSubmitting || isUpdating;

  async function handleSubmit() {
    if (!category) {
      Alert.alert('Select a Category', 'Please choose a defect category before submitting.');
      return;
    }
    if (description.trim().length < 10) {
      Alert.alert('Add a Description', 'Please describe the issue in at least 10 characters.');
      return;
    }

    if (preventsClean) {
      Alert.alert(
        'Mark Room Out of Order?',
        'This will close your active task and mark the room as Out of Order. Maintenance will be notified. This cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Confirm', style: 'destructive', onPress: submitAndAbandon },
        ]
      );
    } else {
      submitOnly();
    }
  }

  async function submitOnly() {
    const result = await dispatch(createMaintenanceRequestThunk({
      roomId,
      category: category!,
      description: description.trim(),
      reportedBy: userId,
      taskId,
      blockedCleaning: false,
    }));

    if (createMaintenanceRequestThunk.fulfilled.match(result)) {
      Alert.alert(
        'Report Submitted',
        'Maintenance has been notified. You can continue cleaning the room.',
        [{ text: 'Continue Cleaning', onPress: () => navigation.goBack() }],
      );
    } else {
      Alert.alert('Submission Failed', 'Could not submit the report. Please try again.');
    }
  }

  async function submitAndAbandon() {
    // 1. File the maintenance request
    const maintResult = await dispatch(createMaintenanceRequestThunk({
      roomId,
      category: category!,
      description: description.trim(),
      reportedBy: userId,
      taskId,
      blockedCleaning: true,
    }));

    if (!createMaintenanceRequestThunk.fulfilled.match(maintResult)) {
      Alert.alert('Submission Failed', 'Could not submit the report. Please try again.');
      return;
    }

    // 2. Abandon the task → room becomes OutOfOrder
    const abandonResult = await dispatch(abandonTaskThunk(taskId));

    if (abandonTaskThunk.fulfilled.match(abandonResult)) {
      Alert.alert(
        'Room Marked Out of Order',
        'The defect has been reported to maintenance and the room has been closed. Your supervisor has been notified.',
        [{ text: 'OK', onPress: () => (navigation as any).popToTop() }],
      );
    } else {
      Alert.alert('Error', 'Defect reported but could not close the task. Please contact your supervisor.');
      (navigation as any).popToTop();
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0F172A' }}>
      {/* Dark hero */}
      <SafeAreaView edges={['top', 'left', 'right']} style={{ backgroundColor: '#0F172A' }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 28 }}>
          <View style={{ marginBottom: 20 }}>
            <Button label="← Back" onPress={() => navigation.goBack()} variant="ghost" size="sm" />
          </View>
          <Text style={{ fontSize: 11, color: '#0D9488', fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 10 }}>
            Defect Report
          </Text>
          <Text style={{ fontSize: 44, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.5, lineHeight: 48, marginBottom: 6 }}>
            Report an Issue
          </Text>
          <Text style={{ fontSize: 14, color: '#94A3B8', lineHeight: 20 }}>
            Notify maintenance of any damage or issues found during cleaning.
          </Text>
        </View>
      </SafeAreaView>

      {/* Light bottom */}
      <View style={{ flex: 1, backgroundColor: '#F8FAFC', borderTopLeftRadius: 28, borderTopRightRadius: 28 }}>
        <SafeAreaView edges={['bottom']} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">

            {/* Category */}
            <View className="mb-2">
              <View className="flex-row items-center gap-2 mb-2.5">
                <Text className="text-[11px] font-bold text-ink-sub tracking-[1.5px] uppercase">Category</Text>
                <View className="flex-1 h-px bg-divider" />
              </View>
              <View className="bg-white rounded-xl border border-border-light overflow-hidden">
                {CATEGORIES.map((cat, i) => (
                  <View key={cat}>
                    {i > 0 && <View className="h-px bg-divider" style={{ marginLeft: 16 }} />}
                    <TouchableOpacity
                      onPress={() => setCategory(cat === category ? null : cat)}
                      activeOpacity={0.7}
                      className="flex-row items-center justify-between px-4 py-3.5">
                      <Text className={`text-[15px] font-semibold ${category === cat ? 'text-gold' : 'text-ink'}`}>
                        {cat}
                      </Text>
                      {category === cat && (
                        <View className="w-5 h-5 rounded-full bg-gold items-center justify-center">
                          <Text className="text-white text-[11px] font-bold">✓</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>

            {/* Description */}
            <View className="mt-5 mb-5">
              <View className="flex-row items-center gap-2 mb-2.5">
                <Text className="text-[11px] font-bold text-ink-sub tracking-[1.5px] uppercase">Description</Text>
                <View className="flex-1 h-px bg-divider" />
              </View>
              <View className="bg-white rounded-xl border border-border-light overflow-hidden">
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Describe the issue clearly, e.g. 'Bathroom faucet dripping from base, visible water damage on cabinet below.'"
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={5}
                  textAlignVertical="top"
                  className="px-4 py-3.5 text-[14px] text-ink leading-6"
                  style={{ minHeight: 120 }}
                />
              </View>
              <Text className="text-[11px] text-ink-muted mt-1.5 pl-1">
                {description.trim().length} characters — minimum 10 required
              </Text>
            </View>

            {/* Impact on Cleaning */}
            <View className="mb-6">
              <View className="flex-row items-center gap-2 mb-2.5">
                <Text className="text-[11px] font-bold text-ink-sub tracking-[1.5px] uppercase">
                  Impact on Cleaning
                </Text>
                <View className="flex-1 h-px bg-divider" />
              </View>

              <View className="bg-white rounded-xl border border-border-light overflow-hidden">
                {/* Option: Can continue */}
                <TouchableOpacity
                  onPress={() => setPreventsClean(false)}
                  activeOpacity={0.7}
                  className="flex-row items-center gap-3 px-4 py-4 border-b border-divider">
                  <View
                    className="w-5 h-5 rounded-full items-center justify-center"
                    style={{
                      borderWidth: 2,
                      borderColor: !preventsClean ? '#0D9488' : '#CBD5E1',
                      backgroundColor: !preventsClean ? '#0D9488' : 'transparent',
                    }}>
                    {!preventsClean && <View className="w-2 h-2 rounded-full bg-white" />}
                  </View>
                  <View className="flex-1">
                    <Text className={`text-[15px] font-semibold ${!preventsClean ? 'text-ink' : 'text-ink-sub'}`}>
                      I can still clean this room
                    </Text>
                    <Text className="text-[12px] text-ink-muted mt-0.5">
                      Defect noted — continue and mark complete when done
                    </Text>
                  </View>
                </TouchableOpacity>

                {/* Option: Cannot continue */}
                <TouchableOpacity
                  onPress={() => setPreventsClean(true)}
                  activeOpacity={0.7}
                  className="flex-row items-center gap-3 px-4 py-4">
                  <View
                    className="w-5 h-5 rounded-full items-center justify-center"
                    style={{
                      borderWidth: 2,
                      borderColor: preventsClean ? '#EF4444' : '#CBD5E1',
                      backgroundColor: preventsClean ? '#EF4444' : 'transparent',
                    }}>
                    {preventsClean && <View className="w-2 h-2 rounded-full bg-white" />}
                  </View>
                  <View className="flex-1">
                    <Text className={`text-[15px] font-semibold ${preventsClean ? 'text-danger' : 'text-ink-sub'}`}>
                      Room cannot be cleaned
                    </Text>
                    <Text className="text-[12px] text-ink-muted mt-0.5">
                      Room will be marked Out of Order and task closed
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>

              {/* Warning callout when OOO selected */}
              {preventsClean && (
                <View className="mt-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3.5">
                  <Text className="text-[12px] font-bold text-red-600 mb-1">⚠ Room will be marked Out of Order</Text>
                  <Text className="text-[12px] text-red-700 leading-5">
                    Your active task will be closed and the room blocked from assignment. Maintenance will be sent to address the issue before the room can be returned to service.
                  </Text>
                </View>
              )}
            </View>

            {/* Submit */}
            <Button
              label={preventsClean ? 'Submit & Mark Out of Order' : 'Submit to Maintenance'}
              onPress={handleSubmit}
              variant={preventsClean ? 'danger' : 'primary'}
              size="lg"
              fullWidth
              loading={isBusy}
            />

          </ScrollView>
        </SafeAreaView>
      </View>
    </View>
  );
}
