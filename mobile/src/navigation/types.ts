import type { StackScreenProps } from '@react-navigation/stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { Mountain } from '../shared/data/mountains';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  VerifyEmail: { email: string };
  ForgotPassword: { email?: string };
};

export type AuthScreenProps<T extends keyof AuthStackParamList> =
  StackScreenProps<AuthStackParamList, T>;

export type MainTabParamList = {
  Home: undefined;
  Maps: undefined;
  Community: undefined;
  Marketplace: undefined;
  Profile: undefined;
};

export type MainTabScreenProps<T extends keyof MainTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, T>,
    RootStackScreenProps<keyof RootStackParamList>
  >;

export type TripDetailParam = {
  id?: string;
  mountainName: string;
  route?: string;
  date?: string;
  duration?: string;
  distance?: string;
  elevation?: number;
  elevationGain?: string;
  status?: 'completed' | 'active' | 'planned' | 'overdue';
  lat?: number;
  lng?: number;
};

export type RootStackParamList = {
  Auth: undefined;
  Main: NavigatorScreenParams<MainTabParamList> | undefined;
  SOS: undefined;
  Emergency: undefined;
  MountainDetail: { mountain?: Mountain; mountainId?: string };
  TripDetail: { trip?: TripDetailParam };
  Settings: undefined;
  CheckInOut:
    | {
        mode?: 'checkin' | 'checkout' | 'active';
        mountainId?: string;
        routeName?: string;
      }
    | undefined;
  VerifyIdentity: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  StackScreenProps<RootStackParamList, T>;

export type ScreenNavigationProp<T extends keyof RootStackParamList> =
  RootStackScreenProps<T>['navigation'];

export type ScreenRouteProp<T extends keyof RootStackParamList> =
  RootStackScreenProps<T>['route'];
