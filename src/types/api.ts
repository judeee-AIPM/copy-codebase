export interface ApiResponse<T> {
  success?: any;
  map: any;
  data: T;
  message?: string;
}
