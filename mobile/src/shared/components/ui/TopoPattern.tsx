import React from 'react';
import { StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import Svg, { Path, Line, Circle, G } from 'react-native-svg';

interface TopoPatternProps {
  stroke?: string;
  opacity?: number;
  variant?: 'hero' | 'banner' | 'compact';
  style?: StyleProp<ViewStyle>;
}

// Signature topographic contour overlay inspired by Indonesian RBI survey sheets.
// Intended strictly for focal plates (hero card, auth header, loading screen,
// mountain header fallback) rather than behind body lists.
const TopoPattern: React.FC<TopoPatternProps> = ({
  stroke = '#C7D5E3',
  opacity = 0.16,
  variant = 'hero',
  style,
}) => {
  return (
    <View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, style]}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={variant === 'compact' ? '0 0 240 120' : '0 0 400 220'}
        preserveAspectRatio="xMidYMid slice"
      >
        {variant === 'compact' ? (
          <G stroke={stroke} strokeOpacity={opacity} fill="none" strokeWidth={1}>
            <Path d="M-20 96 C 28 74, 62 108, 114 78 C 154 54, 192 78, 260 44" />
            <Path d="M-15 116 C 36 92, 76 122, 128 94 C 168 72, 206 94, 265 68" />
            <Path d="M138 54 C 164 40, 206 46, 214 72 C 222 98, 182 114, 152 102 C 122 90, 114 68, 138 54 Z" />
            <Path d="M158 64 C 174 56, 194 62, 196 76 C 198 90, 178 98, 162 90 C 146 82, 144 70, 158 64 Z" />
            <Circle cx="176" cy="77" r="2" fill={stroke} fillOpacity={opacity * 1.3} />
          </G>
        ) : (
          <G stroke={stroke} strokeOpacity={opacity} fill="none" strokeWidth={1.1}>
            {/* Primary summit ridge (upper right) */}
            <Path d="M196 -30 C 245 12, 215 62, 262 96 C 310 130, 368 118, 425 148" />
            <Path d="M236 -30 C 272 8, 250 48, 286 76 C 324 104, 372 96, 425 118" />
            <Path d="M282 -14 C 316 -24, 378 -4, 386 38 C 394 80, 342 102, 302 84 C 262 66, 252 -4, 282 -14 Z" />
            <Path d="M304 6 C 328 -4, 364 12, 366 36 C 368 60, 336 74, 312 62 C 288 50, 282 14, 304 6 Z" />
            <Path d="M322 22 C 336 16, 350 24, 350 36 C 350 48, 336 54, 324 48 C 312 42, 310 26, 322 22 Z" />
            {/* Summit triangulation marker */}
            <Line x1="331" y1="31" x2="331" y2="39" strokeWidth={1.2} />
            <Line x1="327" y1="35" x2="335" y2="35" strokeWidth={1.2} />

            {/* Secondary saddle contour (lower left) */}
            <Path d="M-30 142 C 22 118, 62 152, 114 134 C 166 116, 198 156, 252 190 C 282 208, 312 214, 345 235" />
            <Path d="M-30 172 C 18 152, 54 182, 102 168 C 148 154, 180 186, 224 218" />
            <Path d="M-24 202 C 16 184, 52 212, 98 202 C 128 196, 152 210, 178 232" />

            {/* Subtle corner registration ticks */}
            <Line x1="16" y1="16" x2="26" y2="16" strokeWidth={1} strokeOpacity={opacity * 1.3} />
            <Line x1="16" y1="16" x2="16" y2="26" strokeWidth={1} strokeOpacity={opacity * 1.3} />
            <Line x1="384" y1="204" x2="374" y2="204" strokeWidth={1} strokeOpacity={opacity * 1.3} />
            <Line x1="384" y1="204" x2="384" y2="194" strokeWidth={1} strokeOpacity={opacity * 1.3} />
          </G>
        )}
      </Svg>
    </View>
  );
};

export default TopoPattern;
