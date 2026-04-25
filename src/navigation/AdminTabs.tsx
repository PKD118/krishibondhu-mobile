/**
 * AdminTabs — bottom tabs after an admin signs in.
 * Dashboard / Users / Transactions. Read-only OrderDetail is reused from the
 * Buyer screen with perspective="buyer" for snapshot display.
 */
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { LayoutDashboard, ShoppingBag, User as UserIcon, Users as UsersIcon } from "lucide-react-native";
import { Platform } from "react-native";
import { AdminDashboardScreen } from "@/screens/Admin/Dashboard";
import { AdminUsersScreen } from "@/screens/Admin/Users";
import { AdminUserDetailScreen } from "@/screens/Admin/UserDetail";
import { AdminTransactionsScreen } from "@/screens/Admin/Transactions";
import { OrderDetailScreen } from "@/screens/Buyer/OrderDetail";
import { BuyerProfileScreen } from "@/screens/Buyer/Profile";
import { Text } from "@/components/ui/Text";
import { colors, fonts } from "@/design/tokens";
import { t, useLocaleStore } from "@/lib/i18n";

export type AdminTabParamList = {
  DashboardTab: undefined;
  UsersTab: undefined;
  TransactionsTab: undefined;
  ProfileTab: undefined;
};

export type AdminUsersStackParamList = {
  Users: undefined;
  UserDetail: { uid: string };
};

export type AdminTransactionsStackParamList = {
  Transactions: undefined;
  OrderDetail: { orderId: string };
};

const Tabs = createBottomTabNavigator<AdminTabParamList>();
const UsersStack = createNativeStackNavigator<AdminUsersStackParamList>();
const TransactionsStack = createNativeStackNavigator<AdminTransactionsStackParamList>();

function UsersStackNavigator() {
  return (
    <UsersStack.Navigator screenOptions={{ headerShown: false }}>
      <UsersStack.Screen name="Users">
        {({ navigation }) => (
          <AdminUsersScreen
            onUserPress={(uid) => navigation.navigate("UserDetail", { uid })}
          />
        )}
      </UsersStack.Screen>
      <UsersStack.Screen name="UserDetail">
        {({ navigation, route }) => (
          <AdminUserDetailScreen
            uid={route.params.uid}
            onBack={() => navigation.goBack()}
          />
        )}
      </UsersStack.Screen>
    </UsersStack.Navigator>
  );
}

function TransactionsStackNavigator() {
  return (
    <TransactionsStack.Navigator screenOptions={{ headerShown: false }}>
      <TransactionsStack.Screen name="Transactions">
        {({ navigation }) => (
          <AdminTransactionsScreen
            onOrderPress={(orderId) => navigation.navigate("OrderDetail", { orderId })}
          />
        )}
      </TransactionsStack.Screen>
      <TransactionsStack.Screen name="OrderDetail">
        {({ navigation, route }) => (
          <OrderDetailScreen
            orderId={route.params.orderId}
            onBack={() => navigation.goBack()}
            perspective="buyer"
          />
        )}
      </TransactionsStack.Screen>
    </TransactionsStack.Navigator>
  );
}

export function AdminTabs() {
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
        component={AdminDashboardScreen}
        options={{
          tabBarLabel: () => <TabLabel labelKey="admin.tabDashboard" />,
          tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} strokeWidth={2.2} />,
        }}
      />
      <Tabs.Screen
        name="UsersTab"
        component={UsersStackNavigator}
        options={{
          tabBarLabel: () => <TabLabel labelKey="admin.tabUsers" />,
          tabBarIcon: ({ color, size }) => <UsersIcon size={size} color={color} strokeWidth={2.2} />,
        }}
      />
      <Tabs.Screen
        name="TransactionsTab"
        component={TransactionsStackNavigator}
        options={{
          tabBarLabel: () => <TabLabel labelKey="admin.tabTransactions" />,
          tabBarIcon: ({ color, size }) => <ShoppingBag size={size} color={color} strokeWidth={2.2} />,
        }}
      />
      <Tabs.Screen
        name="ProfileTab"
        component={BuyerProfileScreen}
        options={{
          tabBarLabel: () => <TabLabel labelKey="admin.tabProfile" />,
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
