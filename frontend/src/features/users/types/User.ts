export type { GetUserResponse as User, GetAllUsersResponse as UsersResponse } from '@/api/generated';

import type { BackendFeaturesUsersGetAllUsersGetAllUsersEndpointData } from '@/api/generated';

export type UsersQuery = BackendFeaturesUsersGetAllUsersGetAllUsersEndpointData['query'];
