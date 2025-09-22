export { ApiResponse };

class ApiResponse<T = any> {
  public statusCode: number;
  public data: T;
  public message: string;
  public success: boolean;

  constructor(
    statusCode: number,
    data: T,
    message: string = "Success",
    success?: boolean
  ) {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    this.success = typeof success === 'boolean' ? success : statusCode < 400;
  }
}
