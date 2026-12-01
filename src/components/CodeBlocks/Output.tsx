import { getGradientFirstParam } from '.';
import React from 'react';
import styled from 'styled-components';
import { useShallow } from 'zustand/react/shallow';
import { breakpoints } from '~/components/layout';
import {
  ColorType,
  useInputStore,
  InputState,
  SvgPropsType,
  CssPropsType,
  FilterPropsType,
} from '~/components/store';

export const symbols = /[\r\n%#()<>?[\\\]^`{|}]/g;

const clampNumber = (val: number, min: number, max: number, fallback: number) =>
  Number.isFinite(val) ? Math.min(max, Math.max(min, val)) : fallback;

export const rgbToString = ({ r, g, b, a }: ColorType) =>
  `rgba(${clampNumber(r, 0, 255, 0)},${clampNumber(g, 0, 255, 0)},${clampNumber(
    b,
    0,
    255,
    0
  )},${clampNumber(a, 0, 1, 1)})`;

const Output: React.FC = () => {
  const [svgProps, cssProps, filterProps] = useInputStore(
    useShallow((state: InputState): [SvgPropsType, CssPropsType, FilterPropsType] => [
      state.svgProps,
      state.cssProps,
      state.filterProps,
    ])
  );
  const size = clampNumber(svgProps.size, 1, 400, 250);
  const baseFrequency = clampNumber(svgProps.baseFrequency, 0, 10, 0.65);
  const numOctaves = clampNumber(svgProps.numOctaves, 0, 6, 3);
  const { gradients, showTransparency } = cssProps;
  const contrast = clampNumber(filterProps.contrast, 100, 1000, 170);
  const brightness = clampNumber(filterProps.brightness, 100, 1500, 1000);
  const { invert } = filterProps;

  const svgString = `<!-- svg: first layer -->
<svg viewBox='0 0 ${size} ${size}' xmlns='http://www.w3.org/2000/svg'>
  <filter id='noiseFilter'>
    <feTurbulence 
      type='fractalNoise' 
      baseFrequency='${baseFrequency}' 
      numOctaves='${numOctaves}' 
      stitchTiles='stitch'/>
  </filter>
  
  <rect width='100%' height='100%' filter='url(#noiseFilter)'/>
</svg>`;

  const encodedNoiseBg = `url("data:image/svg+xml,${svgString.replace(
    symbols,
    encodeURIComponent
  )}")`;

  const gradientsString = gradients
    .filter((grad) => grad.isVisible)
    .map(
      (grad) =>
        `${grad.type}-gradient(${getGradientFirstParam(grad)}, ${rgbToString(
          grad.stops[0].color
        )}, ${rgbToString(grad.stops[1].color)})`
    );

  const gradientBackground = [
    ...gradientsString,
    ...(showTransparency ? ['url(/checkers.png)'] : []),
  ].join(', ');

  const filterBackground = [...gradientsString, encodedNoiseBg].join(', ');
  const filterValue = `contrast(${contrast}%) brightness(${brightness}%)${
    invert ? ' invert(100%)' : ''
  }`;

  return (
    <Container>
      <OutputSection>
        <Noise style={{ width: `${size}px`, height: `${size}px`, background: encodedNoiseBg }} />
      </OutputSection>
      <OutputSection>
        <Gradient style={{ background: gradientBackground }} />
      </OutputSection>
      <OutputSection>
        <FilterShadow />
        <Filter style={{ background: filterBackground, filter: filterValue }} />
      </OutputSection>
    </Container>
  );
};

export default Output;

// hacking it for essentially flex-direction: column; which does not work
const Container = styled.div`
  height: 100vh;
  display: flex;
  overflow-y: scroll;
  flex-wrap: wrap;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  @media screen and (max-width: ${breakpoints.md - 1}px) {
    background-color: #fff;
    position: fixed;
    bottom: 0;
    height: 280px;
    overflow-x: scroll;
    flex-wrap: nowrap;
    justify-content: flex-start;
    width: 100vw;
    border-top: 2px solid #333;
  }
`;

const Noise = styled.div`
  box-shadow: rgb(50 50 93 / 23%) 0px 30px 60px -15px, rgb(0 0 0 / 32%) 0px 18px 36px -18px;
`;

const Gradient = styled.div`
  width: 250px;
  height: 250px;
  box-shadow: rgb(50 50 93 / 23%) 0px 30px 60px -15px, rgb(0 0 0 / 32%) 0px 18px 36px -18px;
`;

const OutputSection = styled.div`
  position: relative;
  display: flex;
  justify-content: center;
  width: calc(100vw * 2 / 3);
  margin: 10px;
  @media screen and (max-width: ${breakpoints.md - 1}px) {
    width: auto;
  }
`;

// have to create a new layer, or the filter affects box-shadow
const FilterShadow = styled.div`
  position: absolute;
  top: 0;
  width: 250px;
  height: 250px;
  box-shadow: rgb(50 50 93 / 23%) 0px 30px 60px -15px, rgb(0 0 0 / 32%) 0px 18px 36px -18px;
`;

const Filter = styled.div`
  width: 250px;
  height: 250px;
`;
