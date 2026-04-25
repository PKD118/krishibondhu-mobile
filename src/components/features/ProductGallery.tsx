/**
 * Paged horizontal carousel for product images.
 */
import { useState } from "react";
import { Dimensions, ScrollView, View } from "react-native";
import { Image } from "expo-image";

const FALLBACK_BG = "#F5EFDC";

export function ProductGallery({ images }: { images: string[] }) {
  const [page, setPage] = useState(0);
  const width = Dimensions.get("window").width;

  const list = images.length > 0 ? images : [""];

  return (
    <View>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / width);
          setPage(i);
        }}
        style={{ width, height: width }}
      >
        {list.map((uri, idx) => (
          <View
            key={idx}
            style={{ width, height: width, backgroundColor: FALLBACK_BG, alignItems: "center", justifyContent: "center" }}
          >
            {uri ? (
              <Image
                source={{ uri }}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
                transition={200}
              />
            ) : null}
          </View>
        ))}
      </ScrollView>
      {list.length > 1 ? (
        <View className="absolute bottom-3 left-0 right-0 flex-row items-center justify-center gap-1.5">
          {list.map((_, i) => (
            <View
              key={i}
              className={`h-2 rounded-full ${i === page ? "w-6 bg-amber" : "w-2 bg-paper/70"}`}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}
