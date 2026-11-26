
"use client";

import { useEffect, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export default function ModelTestPage() {
  const [shirtTexture, setShirtTexture] = useState<string | null>(null);
  const [hangerTexture, setHangerTexture] = useState<string | null>(null);

  useEffect(() => {
    const loader = new GLTFLoader();

    loader.load("/models/tshirt.glb", (gltf) => {
      gltf.scene.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;

        const materials = Array.isArray(child.material)
          ? child.material
          : [child.material];

        materials.forEach((material) => {
          if (
            !(material instanceof THREE.MeshStandardMaterial) ||
            !material.map
          ) return;

          const image = material.map.image as
            | HTMLImageElement
            | ImageBitmap;

          const canvas = document.createElement("canvas");
          canvas.width = image.width;
          canvas.height = image.height;

          const context = canvas.getContext("2d");
          if (!context) return;

          context.drawImage(image, 0, 0);

          const imageUrl = canvas.toDataURL("image/png");

          if (child.name === "ShirtOnHanger_Shirt_0") {
            setShirtTexture(imageUrl);
          }

          if (child.name === "ShirtOnHanger_Hanger_0") {
            setHangerTexture(imageUrl);
          }
        });
      });
    });
  }, []);

  const downloadTexture = (image: string, filename: string) => {
    const link = document.createElement("a");
    link.href = image;
    link.download = filename;
    link.click();
  };

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-3 text-3xl font-bold">
          T-Shirt Texture Inspector
        </h1>

        <p className="mb-8 text-gray-600">
          Download the original textures to inspect and edit them locally.
        </p>

        <section className="mb-10 rounded-xl bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">Shirt Texture</h2>

          {shirtTexture ? (
            <>
              <img
                src={shirtTexture}
                alt="Shirt texture"
                className="mb-5 max-h-[450px] max-w-full object-contain"
              />

              <button
                onClick={() =>
                  downloadTexture(shirtTexture, "shirt-texture.png")
                }
                className="rounded-lg bg-black px-5 py-3 text-white"
              >
                Download Shirt Texture
              </button>
            </>
          ) : (
            <p>Loading shirt texture...</p>
          )}
        </section>

        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">Hanger Texture</h2>

          {hangerTexture ? (
            <>
              <img
                src={hangerTexture}
                alt="Hanger texture"
                className="mb-5 max-h-[350px] max-w-full object-contain"
              />

              <button
                onClick={() =>
                  downloadTexture(hangerTexture, "hanger-texture.png")
                }
                className="rounded-lg bg-gray-700 px-5 py-3 text-white"
              >
                Download Hanger Texture
              </button>
            </>
          ) : (
            <p>Loading hanger texture...</p>
          )}
        </section>
      </div>
    </main>
  );
}
