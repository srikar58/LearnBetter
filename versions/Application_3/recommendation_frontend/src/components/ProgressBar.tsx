import React from "react";

function shadeColor(color: string, percent: number): string {
  let R = parseInt(color.substring(1, 3), 16);
  let G = parseInt(color.substring(3, 5), 16);
  let B = parseInt(color.substring(5, 7), 16);

  R = parseInt(`${(R * (100 + percent)) / 100}`, 10);
  G = parseInt(`${(G * (100 + percent)) / 100}`, 10);
  B = parseInt(`${(B * (100 + percent)) / 100}`, 10);

  R = R < 255 ? R : 255;
  G = G < 255 ? G : 255;
  B = B < 255 ? B : 255;

  const RR = R.toString(16).length === 1 ? `0${R.toString(16)}` : R.toString(16);
  const GG = G.toString(16).length === 1 ? `0${G.toString(16)}` : G.toString(16);
  const BB = B.toString(16).length === 1 ? `0${B.toString(16)}` : B.toString(16);

  return `#${RR}${GG}${BB}`;
}

const DEFAULT_RADIUS = 60;
const MAX_VALUE = 10;

const Direction = {
  CLOCKSWISE: -1,
  ANTI_CLOCKWISE: 1,
};

interface Props {
  maxValue?: number;
  selectedValue?: number;
  radius?: number;
  strokeWidth?: number;
  label?: string;
  activeStrokeColor?: string;
  inactiveStrokeColor?: string;
  labelFontSize?: number;
  valueFontSize?: number;
  withGradient?: boolean;
  anticlockwise?: boolean;
  initialAngularDisplacement?: number;
  backgroundColor?: string;
  textColor?: string;
}

const CircularProgressBar: React.FC<Props> = ({
  maxValue = MAX_VALUE,
  selectedValue = 0,
  radius = DEFAULT_RADIUS,
  strokeWidth = DEFAULT_RADIUS / 5,
  label = "",
  activeStrokeColor = "#05a168",
  inactiveStrokeColor = "#ffadad",
  backgroundColor = "#fff",
  textColor = "#000",
  labelFontSize = Math.floor(DEFAULT_RADIUS / 3),
  valueFontSize = Math.floor(DEFAULT_RADIUS / 2.5),
  withGradient = false,
  anticlockwise = false,
  initialAngularDisplacement = 0,
}) => {
  const generatePie = (value: number): string => {
    const x = radius - Math.cos((2 * Math.PI) / (100 / value)) * radius;
    const y = radius + Math.sin((2 * Math.PI) / (100 / value)) * radius;
    const long = value <= 50 ? 0 : 1;
    return `M${radius} ${radius} L${radius} ${0} A${radius} ${radius} 0 ${long} 1 ${y} ${x} Z`;
  };

  const calculateSegmentAngle = (
    centralAngle: number,
    innerRadius: number,
    outerRadius: number
  ) => {
    const calculateSinAndCosByAngle = (angle: number) => ({
      sin: Math.sin(angle),
      cos: Math.cos(angle),
    });

    const start = calculateSinAndCosByAngle(centralAngle);
    const end = calculateSinAndCosByAngle(centralAngle + (2 * Math.PI) / maxValue);

    const startOuter = {
      x: radius + start.cos * outerRadius,
      y: radius + start.sin * outerRadius,
    };
    const startInner = {
      x: radius + start.cos * innerRadius,
      y: radius + start.sin * innerRadius,
    };
    const endOuter = {
      x: radius + end.cos * outerRadius,
      y: radius + end.sin * outerRadius,
    };
    const endInner = {
      x: radius + end.cos * innerRadius,
      y: radius + end.sin * innerRadius,
    };

    const largeArcFlag = 0;
    const sweepFlag = 1;

    return [
      `M ${startOuter.x} ${startOuter.y}`,
      `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} ${sweepFlag} ${endOuter.x} ${endOuter.y}`,
      `L ${endInner.x} ${endInner.y}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} ${sweepFlag === 1 ? 0 : 1} ${startInner.x} ${startInner.y}`,
      "Z",
    ].join(" ");
  };

  const renderSegments = (count: number) => {
    const segments = [];
    const innerRadius = radius - strokeWidth;
    const outerRadius = radius;
    const initialAngle = -Math.PI / 2;

    for (let i = 0; i < count; i += 1) {
      const centralAngle = initialAngle + (i * (2 * Math.PI)) / count;
      const d = calculateSegmentAngle(centralAngle, innerRadius, outerRadius);
      const fill = i < selectedValue ? activeStrokeColor : inactiveStrokeColor;
      segments.push(
        <path key={i} d={d} fill={fill} stroke="#fff" strokeWidth={1} />
      );
    }

    return segments;
  };

  const findActiveStrokeColor = () => {
    if (withGradient) {
      return `url(#${activeStrokeColor})`;
    }
    return activeStrokeColor;
  };

  const circleRadius = radius - strokeWidth / 2;
  const diameter = 2 * radius;
  const textValueY = radius + valueFontSize / 3;
  const textLabelY = textValueY + labelFontSize;

  const angle =
    (selectedValue / maxValue) *
    360 *
    (anticlockwise ? Direction.ANTI_CLOCKWISE : Direction.CLOCKSWISE);
  const rotation = initialAngularDisplacement - 90;

  return (
    <svg width={diameter} height={diameter} viewBox={`0 0 ${diameter} ${diameter}`}>
      {withGradient && (
        <defs>
          <linearGradient id={activeStrokeColor} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={shadeColor(activeStrokeColor, 15)} />
            <stop offset="100%" stopColor={shadeColor(activeStrokeColor, -15)} />
          </linearGradient>
        </defs>
      )}
      <circle
        cx={radius}
        cy={radius}
        r={circleRadius}
        fill={backgroundColor}
        stroke="none"
      />
      {renderSegments(maxValue)}
      <g transform={`rotate(${rotation} ${radius} ${radius})`}>
        {selectedValue > 0 && angle === 360 && (
          <circle cx={radius} cy={radius} r={0} fill={findActiveStrokeColor()} />
        )}
        {selectedValue > 0 && angle !== 360 && (
          <path d={generatePie(0)} fill="none" />
        )}
      </g>
      <text
        fill={textColor}
        fontSize={valueFontSize}
        fontWeight="bold"
        x={radius}
        y={textValueY}
        textAnchor="middle"
      >
        {selectedValue}/{maxValue}
      </text>
      {Boolean(label.length) && (
        <text
          fill={textColor}
          fontSize={labelFontSize}
          x={radius}
          y={textLabelY}
          textAnchor="middle"
        >
          {label}
        </text>
      )}
    </svg>
  );
};

export default CircularProgressBar;
