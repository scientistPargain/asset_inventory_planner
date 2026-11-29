export interface IStorageClient {
  uploadImage: (folder: string, file: File) => Promise<string>;
}
