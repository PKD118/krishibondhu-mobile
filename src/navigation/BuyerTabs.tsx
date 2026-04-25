/**
 * BuyerTabs — bottom tabs after a buyer signs in.
 *
 * Each tab can host its own native stack so that drilling into a product or
 * order doesn't dismiss the tab bar abruptly (we hide it on detail screens
 * via screenOptions instead).
 */
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Home as HomeIcon, ShoppingBag, User as UserIcon } from "lucide-react-native";
import { Platform } from "react-native";
import { BuyerHomeScreen } from "@/screens/Buyer/Home";
import { BuyerProductDetailScreen } from "@/screens/Buyer/ProductDetail";
import { BuyerPlaceOrderScreen } from "@/screens/Buyer/PlaceOrder";
import { BuyerOrderHistoryScreen } from "@/screens/Buyer/OrderHistory";
import { OrderDetailScreen } from "@/screens/Buyer/OrderDetail";
import { BuyerProfileScreen } from "@/screens/Buyer/Profile";
import { Text } from "@/components/ui/Text";
import { colors, fonts } from "@/design/tokens";
import { t, useLocaleStore } from "@/lib/i18n";

export type BuyerTabParamList = {
  HomeTab: undefined;
  OrdersTab: undefined;
  ProfileTab: undefined;
};

export type BuyerHomeStackParamList = {
  Home: undefined;
  ProductDetail: { productId: string };
  PlaceOrder: { productId: string };
};

export type BuyerOrdersStackParamList = {
  OrderHistory: undefined;
  OrderDetail: { orderId: string };
};

const Tabs = createBottomTabNavigator<BuyerTabParamList>();
const HomeStack = createNativeStackNavigator<BuyerHomeStackParamList>();
const OrdersStack = createNativeStackNavigator<BuyerOrdersStackParamList>();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="Home">
        {({ navigation }) => (
          <BuyerHomeScreen
            onProductPress={(productId) =>
              navigation.navigate("ProductDetail", { productId })
            }
          />
        )}
      </HomeStack.Screen>
      <HomeStack.Screen name="ProductDetail">
        {({ navigation, route }) => (
          <BuyerProductDetailScreen
            productId={route.params.productId}
            onBack={() => navigation.goBack()}
            onPlaceOrder={(productId) => navigation.navigate("PlaceOrder", { productId })}
          />
        )}
      </HomeStack.Screen>
      <HomeStack.Screen name="PlaceOrder">
        {({ navigation, route }) => (
          <BuyerPlaceOrderScreen
            productId={route.params.productId}
            onBack={() => navigation.goBack()}
            onPlaced={() => navigation.popToTop()}
          />
        )}
      </HomeStack.Screen>
    </HomeStack.Navigator>
  );
}

function OrdersStackNavigator() {
  return (
    <OrdersStack.Navigator screenOptions={{ headerShown: false }}>
      <OrdersStack.Screen name="OrderHistory">
        {({ navigation }) => (
          <BuyerOrderHistoryScreen
            onOrderPress={(orderId) => navigation.navigate("OrderDetail", { orderId })}
          />
        )}
      </OrdersStack.Screen>
      <OrdersStack.Screen name="OrderDetail">
        {({ navigation, route }) => (
          <OrderDetailScreen
            orderId={route.params.orderId}
            onBack={() => navigation.goBack()}
            perspective="buyer"
          />
        )}
      </OrdersStack.Screen>
    </OrdersStack.Navigator>
  );
}

export function BuyerTabs() {
  // Touch the locale store so a locale change forces tab labels to re-render.
  useLocaleStore((s) => s.locale);

  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.harvest,
        tabBarInactiveTintColor: colors.forest40,
        tabBarStyle: {
          backgroundColor: colors.paper,
          borderTopColor: colors.hairline,
          height: Platform.OS === "ios" ? 84 : 64,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontFamily: fonts.jakartaMedium, fontSize: 11 },
      }}
    >
      <Tabs.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{
          tabBarLabel: () => <TabLabel labelKey="buyer.tabHome" />,
          tabBarIcon: ({ color, size }) => <HomeIcon size={size} color={color} strokeWidth={2.2} />,
        }}
      />
      <Tabs.Screen
        name="OrdersTab"
        component={OrdersStackNavigator}
        options={{
          tabBarLabel: () => <TabLabel labelKey="buyer.tabOrders" />,
          tabBarIcon: ({ color, size }) => <ShoppingBag size={size} color={color} strokeWidth={2.2} />,
        }}
      />
      <Tabs.Screen
        name="ProfileTab"
        component={BuyerProfileScreen}
        options={{
          tabBarLabel: () => <TabLabel labelKey="buyer.tabProfile" />,
          tabBarIcon: ({ color, size }) => <UserIcon size={size} color={color} strokeWidth={2.2} />,
        }}
      />
    </Tabs.Navigator>
  );
}

function TabLabel({ labelKey }: { labelKey: string }) {
  return (
    <Text weight="medium" className="text-[11px] text-forest-70">
      {t(labelKey)}
    </Text>
  );
}
