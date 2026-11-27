import React, { ReactNode, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Animated, { Extrapolation, interpolate, SharedValue, useAnimatedStyle } from 'react-native-reanimated';

interface CollapsibleProps {
  /** 0 — свёрнуто, 1 — развёрнуто. Управляется снаружи (обычно через useTimingValue). */
  progress: SharedValue<number>;
  /** Нужно только для доступности и касаний: свёрнутое содержимое не должно быть активным. */
  expanded: boolean;
  children: ReactNode;
}

/**
 * Плавно раскрывает и сворачивает блок: высота интерполируется от 0 до измеренной высоты содержимого.
 * Содержимое измеряется через onLayout (оно лежит внутри абсолютно позиционированного контейнера),
 * поэтому высоту не нужно знать заранее, а соседние элементы сдвигаются вместе с анимацией.
 */
export default function Collapsible({ progress, expanded, children }: CollapsibleProps) {
  const [contentHeight, setContentHeight] = useState(0);

  const animatedStyle = useAnimatedStyle(() => ({
    height: interpolate(progress.value, [0, 1], [0, contentHeight], Extrapolation.CLAMP),
    opacity: interpolate(progress.value, [0, 1], [0, 1], Extrapolation.CLAMP),
  }));

  const handleLayout = (event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.height;
    setContentHeight((prev) => (Math.abs(prev - next) > 0.5 ? next : prev));
  };

  return (
    <Animated.View style={[styles.clip, animatedStyle]}>
      <View
        style={[styles.inner, { pointerEvents: expanded ? 'auto' : 'none' }]}
        onLayout={handleLayout}
        accessibilityElementsHidden={!expanded}
        importantForAccessibility={expanded ? 'auto' : 'no-hide-descendants'}
      >
        {children}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  clip: {
    overflow: 'hidden',
  },
  inner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
});
