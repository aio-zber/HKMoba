import React, { useCallback, useState } from 'react';
import {
  View, Text, ScrollView, RefreshControl,
  TouchableOpacity, useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/store';
import { RootState } from '@/store/rootReducer';
import { fetchRoomsThunk } from '@/store/slices/roomsSlice';
import { RoomStatusConfig } from '@/constants/roomStatus';
import { Room } from '@/types/domain.types';
import { RoomStatus } from '@/types/enums';

const COLUMNS = 4;
const H_PAD   = 20;
const GAP     = 8;

export default function RoomStatusMapScreen() {
  const dispatch  = useDispatch<AppDispatch>();
  const { width } = useWindowDimensions();
  const { rooms, isLoading } = useSelector((state: RootState) => state.rooms);
  const [filter, setFilter] = useState<RoomStatus | null>(null);

  useFocusEffect(useCallback(() => { dispatch(fetchRoomsThunk()); }, [dispatch]));

  // Chip dimensions — always 4 columns, responsive to screen width
  const chipWidth  = Math.floor((width - H_PAD * 2 - GAP * (COLUMNS - 1)) / COLUMNS);
  const chipHeight = Math.round(chipWidth * 0.82);

  // Floors sorted ascending; within each floor, rooms sorted by roomNumber
  const floors = [...new Set(rooms.map(r => r.floor))].sort((a, b) => a - b);

  const displayRooms = filter ? rooms.filter(r => r.status === filter) : rooms;

  // Count per status across all rooms (for filter chips)
  const counts = Object.values(RoomStatus).reduce<Record<string, number>>((acc, s) => {
    acc[s] = rooms.filter(r => r.status === s).length;
    return acc;
  }, {});

  return (
    <SafeAreaView className="flex-1 bg-cream">
      {/* Header */}
      <View className="px-5 pt-6 pb-3 flex-row justify-between items-baseline">
        <Text className="text-[26px] font-bold text-ink tracking-tight">Room Map</Text>
        <Text className="text-sm text-ink-sub">{rooms.length} rooms · {floors.length} floors</Text>
      </View>

      {/* Filter chips — wrap so all 8 statuses are always visible */}
      <View style={{ paddingHorizontal: H_PAD, paddingBottom: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        <TouchableOpacity
          onPress={() => setFilter(null)}
          style={{
            flexDirection: 'row', alignItems: 'center', gap: 5,
            paddingVertical: 5, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1.5,
            backgroundColor: !filter ? '#0F172A' : '#FFFFFF',
            borderColor: !filter ? '#0F172A' : '#E2E8F0',
          }}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: !filter ? '#FFFFFF' : '#64748B' }}>All</Text>
          <View style={{ backgroundColor: !filter ? 'rgba(255,255,255,0.18)' : '#F1F5F9', borderRadius: 8, paddingHorizontal: 5, paddingVertical: 1 }}>
            <Text style={{ fontSize: 10, fontWeight: '700', color: !filter ? '#FFFFFF' : '#64748B' }}>{rooms.length}</Text>
          </View>
        </TouchableOpacity>

        {Object.values(RoomStatus).map(s => {
          const config   = RoomStatusConfig[s];
          const isActive = filter === s;
          const count    = counts[s] ?? 0;
          return (
            <TouchableOpacity
              key={s}
              onPress={() => setFilter(isActive ? null : s)}
              style={{
                flexDirection: 'row', alignItems: 'center', gap: 5,
                paddingVertical: 5, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1.5,
                backgroundColor: isActive ? config.color : '#FFFFFF',
                borderColor: isActive ? config.color : '#E2E8F0',
              }}>
              {!isActive && <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: config.color }} />}
              <Text style={{ fontSize: 12, fontWeight: '700', color: isActive ? '#FFFFFF' : '#334155' }}>
                {config.shortLabel}
              </Text>
              {count > 0 && (
                <View style={{ backgroundColor: isActive ? 'rgba(255,255,255,0.22)' : config.bgColor, borderRadius: 8, paddingHorizontal: 5, paddingVertical: 1 }}>
                  <Text style={{ fontSize: 10, fontWeight: '700', color: isActive ? '#FFFFFF' : config.color }}>{count}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Floor grid */}
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: H_PAD, paddingBottom: 32 }}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={() => dispatch(fetchRoomsThunk())} tintColor="#0D9488" />
        }>

        {floors.map(floor => {
          const allFloorRooms     = rooms.filter(r => r.floor === floor);
          const filteredFloorRooms = displayRooms
            .filter(r => r.floor === floor)
            .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true }));

          if (filteredFloorRooms.length === 0) return null;

          // Status breakdown for this floor (all rooms on floor, regardless of filter)
          const floorStatusCounts = Object.values(RoomStatus)
            .map(s => ({ s, config: RoomStatusConfig[s], n: allFloorRooms.filter(r => r.status === s).length }))
            .filter(x => x.n > 0);

          const fillerCount = (COLUMNS - (filteredFloorRooms.length % COLUMNS)) % COLUMNS;

          return (
            <View key={floor} className="mb-6">
              {/* Floor header */}
              <View className="mb-3">
                <View className="flex-row items-center gap-3 mb-1.5">
                  <Text className="text-[11px] font-bold text-ink-sub tracking-[2px] uppercase">
                    Floor {floor}
                  </Text>
                  <View className="flex-1 h-px bg-divider" />
                  <Text className="text-[11px] text-ink-muted">{allFloorRooms.length} rooms</Text>
                </View>

                {/* Per-floor status summary dots */}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {floorStatusCounts.map(({ s, config, n }) => (
                    <View key={s} style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: config.color }} />
                      <Text style={{ fontSize: 10, color: '#64748B', fontWeight: '600' }}>
                        {n} {config.shortLabel}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Room chips — adaptive column grid with ghost fillers */}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
                {filteredFloorRooms.map(room => (
                  <RoomChip key={room.id} room={room} width={chipWidth} height={chipHeight} />
                ))}
                {Array.from({ length: fillerCount }).map((_, i) => (
                  <View key={`filler-${i}`} style={{ width: chipWidth, height: chipHeight }} />
                ))}
              </View>
            </View>
          );
        })}

        {displayRooms.length === 0 && (
          <View className="items-center py-16">
            <Text className="text-lg font-semibold text-ink mb-1">No rooms</Text>
            <Text className="text-sm text-ink-muted">No rooms match the selected filter.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function RoomChip({ room, width, height }: { room: Room; width: number; height: number }) {
  const config    = RoomStatusConfig[room.status];
  // Shrink font for longer room numbers (4+ chars) to prevent overflow
  const numLen    = room.roomNumber.length;
  const numSize   = numLen <= 3 ? 15 : numLen === 4 ? 13 : 11;

  return (
    <View
      style={{
        width, height,
        borderRadius: 12,
        backgroundColor: config.bgColor,
        borderWidth: 1.5,
        borderColor: config.color,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 2,
      }}>
      <Text
        style={{ fontSize: numSize, fontWeight: '700', color: config.color, textAlign: 'center' }}
        numberOfLines={1}
        adjustsFontSizeToFit>
        {room.roomNumber}
      </Text>
      <Text style={{ fontSize: 9, fontWeight: '600', color: config.color, marginTop: 2, letterSpacing: 0.3, opacity: 0.85 }}>
        {config.shortLabel}
      </Text>
    </View>
  );
}
