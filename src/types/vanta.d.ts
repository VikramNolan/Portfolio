declare module "vanta/dist/vanta.fog.min" {
  type VantaOptions = Record<string, unknown>;
  type VantaInstance = {
    destroy: () => void;
    resize?: () => void;
  };
  const factory: (options: VantaOptions) => VantaInstance;
  export default factory;
}

declare module "vanta/dist/vanta.halo.min" {
  type VantaOptions = Record<string, unknown>;
  type VantaInstance = {
    destroy: () => void;
    resize?: () => void;
  };
  const factory: (options: VantaOptions) => VantaInstance;
  export default factory;
}

declare module "vanta/dist/vanta.net.min" {
  type VantaOptions = Record<string, unknown>;
  type VantaInstance = {
    destroy: () => void;
    resize?: () => void;
  };
  const factory: (options: VantaOptions) => VantaInstance;
  export default factory;
}
