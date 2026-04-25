/**
 * SellerTabs — bottom tabs after a seller signs in.
 *
 * Dashboard tab can deep-link into the Orders tab via a tab nav handle.
 * Each tab hosts its own native stack so detail screens push above the tab.
 */
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { LayoutDashboard, Package, ShoppingBag, User as UserIcon } from "lucide-react-native";
import { Platform } from "react-native";
import { SellerDashboardScreen } from "@/screens/Seller/Dashboard";
import { SellerProductsScreen } from "@/screens/Seller/Products";
import { SellerProductFormScreen } from "@/screens/Seller/ProductForm";
import { SellerOrdersScreen } from "@/screens/Seller/Orders";
import { SellerOrderDetailScreen } from "@/screens/Seller/OrderDetail";
import { SellerProfileScreen } from "@/screens/Seller/Profile";
import { Text } from "@/components/ui/Text";
import { colors, fonts } from "@/design/tokens";
import { t, useLocaleStore } from "@/lib/i18n";

export type SellerTabParamList = {
  DashboardTab: undefined;
  ProductsTab: undefined;
  OrdersTab: undefined;
  ProfileTab: undefined;
};

export type SellerProductsStackParamList = {
  Products: undefined;
  ProductForm: { productId?: string };
};

export type SellerOrdersStackParamList = {
  Orders: undefined;
  OrderDetail: { orderId: string };
};

const Tabs = createBottomTabNavigator<SellerTabParamList>();
const ProductsStack = createNativeStackNavigator<SellerProductsStackParamList>();
const OrdersStack = createNativeStackNavigator<SellerOrdersStackParamList>();

function ProductsStackNavigator() {
  return (
    <ProductsStack.Navigator screenOptions={{ headerShown: false }}>
      <ProductsStack.Screen name="Products">
        {({ navigation }) => (
          <SellerProductsScreen
            onAdd={() => navigation.navigate("ProductForm", { productId: undefined })}
            onEdit={(productId) => navigation.navigate("ProductForm", { productId })}
          />
        )}
      </ProductsStack.Screen>
      <ProductsStack.Screen name="ProductForm">
        {({ navigation, route }) => (
          <SellerProductFormScreen
            productId={route.params?.productId}
            onBack={() => navigation.goBack()}
            onSaved={() => navigation.goBack()}
          />
        )}
      </ProductsStack.Screen>
    </ProductsStack.Navigator>
  );
}

function OrdersStackNavigator() {
  return (
    <OrdersStack.Navigator screenOptions={{ headerShown: false }}>
      <OrdersStack.Screen name="Orders">
        {({ navigation }) => (
          <SellerOrdersScreen
            onOrderPress={(orderId) => navigation.navigate("OrderDetail", { orderId })}
          />
        )}
      </OrdersStack.Screen>
      <OrdersStack.Screen name="OrderDetail">
        {({ navigation, route }) => (
          <SellerOrderDetailScreen
            orderId={route.params.orderId}
            onBack={() => navigation.goBack()}
          />
        )}
      </OrdersStack.Screen>
    </OrdersStack.Navigator>
  );
}

export function SellerTabs() {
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
        name="DashboardTab"
        options={{
          tabBarLabel: () => <TabLabel labelKey="seller.tabDashboard" />,
          tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} strokeWidth={2.2} />,
        }}
      >
        {({ navigation }) => (
          <SellerDashboardScreen
            onOpenOrders={() => navigation.navigate("OrdersTab" as never)}
            onOpenOrderDetail={(orderId) =>
              navigation.navigate("OrdersTab" as never, {
                screen: "OrderDetail",
                params: { orderId },
              } as never)
            }
          />
        )}
      </Tabs.Screen>
      <Tabs.Screen
        name="ProductsTab"
        component={ProductsStackNavigator}
        options={{
          tabBarLabel: () => <TabLabel labelKey="seller.tabProducts" />,
          tabBarIcon: ({ color, size }) => <Package size={size} color={color} strokeWidth={2.2} />,
        }}
      />
      <Tabs.Screen
        name="OrdersTab"
        component={OrdersStackNavigator}
        options={{
          tabBarLabel: () => <TabLabel labelKey="seller.tabOrders" />,
          tabBarIcon: ({ color, size }) => <ShoppingBag size={size} color={color} strokeWidth={2.2} />,
        }}
      />
      <Tabs.Screen
        name="ProfileTab"
        component={SellerProfileScreen}
        options={{
          tabBarLabel: () => <TabLabel labelKey="seller.tabProfile" />,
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
