import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/react-query';
import { Card } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useFiles, useUploadFile, useDownloadFile, useDeleteFile } from '@/hooks/use-api';
import {
  Upload,
  Download,
  Folder,
  File,
  FileText,
  Image,
  Archive,
  Loader2,
  Search,
  ArrowLeft,
  Trash2,
  RefreshCw,
  ChevronRight
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import type { FileItem } from '@/types/api';

const FileIcon = ({ fileName, isDirectory }: { fileName: string; isDirectory: boolean }) => {
  if (isDirectory) return <Folder className="size-5 shrink-0 fill-current text-primary" aria-hidden />;

  let Icon = File;
  switch (fileName.split('.').pop()?.toLowerCase()) {
    case 'txt':
    case 'md':
    case 'json':
      Icon = FileText;
      break;
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif':
    case 'svg':
      Icon = Image;
      break;
    case 'zip':
    case 'tar':
    case 'gz':
    case 'rar':
      Icon = Archive;
      break;
  }
  return <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden />;
};

// The transparent file input covers the button and takes its clicks and focus
const UploadButton = ({
  onChange,
  disabled,
  isPending,
}: {
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  disabled: boolean;
  isPending: boolean;
}) => (
  <div className="relative w-fit rounded-full focus-within:ring-[3px] focus-within:ring-ring/50">
    <input
      type="file"
      aria-label="Upload file"
      onChange={onChange}
      className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      disabled={disabled}
    />
    <Button disabled={disabled} tabIndex={-1} aria-hidden>
      {isPending ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
      Upload file
    </Button>
  </div>
);

export default function Files() {
  const [currentPath, setCurrentPath] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { data: files, isLoading, error } = useFiles(currentPath);
  const uploadMutation = useUploadFile();
  const downloadMutation = useDownloadFile();
  const deleteMutation = useDeleteFile();
  const queryClient = useQueryClient();

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await queryClient.invalidateQueries({
      queryKey: queryKeys.files.list(currentPath)
    });
    setIsRefreshing(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      uploadMutation.mutate(
        { path: currentPath, file },
        {
          onSuccess: () => {
            setSelectedFile(null);
            // Reset input
            event.target.value = '';
          },
        }
      );
    }
  };

  const handleDownload = (filePath: string, filename: string) => {
    downloadMutation.mutate({ path: filePath, filename });
  };

  const navigateToPath = (path: string) => {
    setCurrentPath(path);
    setSearchTerm('');
  };

  const goBack = () => {
    if (files?.current_path !== '/') {
      setCurrentPath(files?.parent_path_encoded || '');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Transform FilesResponse to unified array
  const allFiles: (FileItem & { is_directory: boolean })[] = files ? [
    ...files.files.map(file => ({ ...file, is_directory: false })),
    ...files.directories.map(dir => ({ ...dir, is_directory: true }))
  ] : [];

  const filteredFiles = allFiles.filter((file) =>
    file.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const fileCount = filteredFiles.filter((f) => !f.is_directory).length;
  const folderCount = filteredFiles.length - fileCount;

  const mutationError = uploadMutation.error || downloadMutation.error || deleteMutation.error;
  const storage = files?.storage_usage;
  const uploadButton = (
    <UploadButton
      onChange={handleFileUpload}
      disabled={uploadMutation.isPending || !files}
      isPending={uploadMutation.isPending}
    />
  );
  const pathSegments = files?.current_path.split('/').filter(Boolean) ?? [];
  const rootName = files && !storage ? 'Shared folder' : 'My files';

  return (
    <div className="space-y-6 py-8 sm:py-12">
      <title>Files | EasyTP</title>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold sm:text-4xl">Files</h1>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={isRefreshing || isLoading}
            >
              <RefreshCw className={`size-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>

            {uploadButton}
          </div>
        </div>

        {files && (
          <p className="mt-3 max-w-prose text-muted-foreground">
            {storage ? (
              <>
                These files are available inside your running apps at{' '}
                <code className="font-mono text-foreground">/data/myData</code>.
              </>
            ) : (
              <>
                This is the shared folder. Students can read these files, but not change them, from
                inside their apps at{' '}
                <code className="font-mono text-foreground">/data/readonly</code>.
              </>
            )}
          </p>
        )}
      </div>

      {/* Storage quota (students and guests only; the backend sends null otherwise) */}
      {storage && (
        <Card className="flex-row flex-wrap items-center gap-x-6 gap-y-3 p-5">
          <span
            className={`font-display text-2xl font-bold tabular-nums ${
              storage.percentage >= 90
                ? 'text-destructive'
                : storage.percentage >= 70
                  ? 'text-warning'
                  : ''
            }`}
          >
            {storage.percentage.toFixed(1)}%
          </span>
          <div className="min-w-48 flex-1">
            <p className="text-sm tabular-nums">
              {storage.current_mb.toFixed(1)} MB of {storage.limit_mb} MB used
            </p>
            <div
              role="progressbar"
              aria-label="Storage used"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(storage.percentage)}
              className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
            >
              <div
                className={`h-full rounded-full transition-[width] duration-500 ${
                  storage.percentage >= 90
                    ? 'bg-destructive'
                    : storage.percentage >= 70
                      ? 'bg-warning'
                      : 'bg-pop-1'
                }`}
                style={{ width: `${Math.min(100, storage.percentage)}%` }}
              />
            </div>
          </div>
        </Card>
      )}

      {uploadMutation.isPending && selectedFile && (
        <p role="status" className="flex items-center gap-2 rounded-xl bg-info/10 px-4 py-3 text-sm">
          <Loader2 className="size-4 shrink-0 animate-spin text-info" aria-hidden />
          <span className="min-w-0 truncate">Uploading {selectedFile.name}</span>
          <span className="shrink-0 tabular-nums text-muted-foreground">
            {formatFileSize(selectedFile.size)}
          </span>
        </p>
      )}

      {mutationError && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {mutationError.message}
        </p>
      )}

      <Card className="gap-0 overflow-hidden p-0">
        {/* Location and search */}
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-h-9 min-w-0 items-center gap-3">
            {files && files.current_path !== '/' && (
              <Button variant="outline" size="sm" onClick={goBack}>
                <ArrowLeft className="size-4" />
                Back
              </Button>
            )}
            <nav aria-label="Current folder" className="min-w-0">
              <ol className="flex flex-wrap items-center gap-1 text-sm">
                <li>
                  {pathSegments.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => navigateToPath('')}
                      className="cursor-pointer rounded-md px-1 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {rootName}
                    </button>
                  ) : (
                    <span className="px-1 font-semibold">{rootName}</span>
                  )}
                </li>
                {pathSegments.map((segment, i) => (
                  <li key={i} className="flex min-w-0 items-center gap-1">
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                    <span
                      className={`break-all ${i === pathSegments.length - 1 ? 'font-semibold' : 'text-muted-foreground'}`}
                    >
                      {segment}
                    </span>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
          <div className="relative sm:w-64">
            <Search
              className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="text"
              aria-label="Search this folder"
              placeholder="Search this folder"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {isLoading ? (
          <div role="status" className="flex items-center gap-2 px-4 py-12 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-primary" aria-hidden />
            Loading files...
          </div>
        ) : error ? (
          <p role="alert" className="px-4 py-12 text-sm text-destructive">
            Couldn't load this folder. Select Refresh to try again.
          </p>
        ) : filteredFiles.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-14 text-center text-sm">
            <p className="font-display text-xl font-bold">
              {searchTerm ? `Nothing here matches "${searchTerm}"` : 'This folder is empty'}
            </p>
            <p className="mt-1 text-muted-foreground">
              {searchTerm
                ? 'Search only covers the names in this folder.'
                : 'Upload a file to add it here.'}
            </p>
            {!searchTerm && <div className="mt-5">{uploadButton}</div>}
          </div>
        ) : (
          <table className="w-full table-fixed text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">Name</th>
                <th scope="col" className="hidden w-28 px-4 py-2 text-right font-medium sm:table-cell">
                  Size
                </th>
                <th scope="col" className="w-24 px-4 py-2">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredFiles.map((file) => {
                const size =
                  !file.is_directory && file.size != null ? formatFileSize(file.size) : null;

                return (
                  <tr key={file.name} className="transition-colors hover:bg-accent/50">
                    <td className="px-4 py-2">
                      <div className="flex min-h-8 items-center gap-3">
                        <FileIcon fileName={file.name} isDirectory={file.is_directory} />
                        <div className="min-w-0 flex-1">
                          {file.is_directory ? (
                            <button
                              type="button"
                              onClick={() => navigateToPath(file.path)}
                              title={file.name}
                              className="block w-full cursor-pointer truncate rounded-sm text-left font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {file.name}
                            </button>
                          ) : (
                            <span className="block truncate" title={file.name}>
                              {file.name}
                            </span>
                          )}
                          {size && (
                            <span className="font-mono text-xs text-muted-foreground sm:hidden">
                              {size}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-2 text-right font-mono text-xs whitespace-nowrap tabular-nums text-muted-foreground sm:table-cell">
                      {size}
                    </td>
                    <td className="px-3 py-2">
                      {!file.is_directory && (
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            aria-label={`Download ${file.name}`}
                            title="Download"
                            onClick={() => handleDownload(file.path, file.name)}
                            disabled={downloadMutation.isPending}
                          >
                            {downloadMutation.isPending &&
                            downloadMutation.variables?.path === file.path ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : (
                              <Download className="size-4" />
                            )}
                          </Button>

                          {files?.permissions?.can_delete && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="size-8 hover:bg-destructive/10 hover:text-destructive"
                                  aria-label={`Delete ${file.name}`}
                                  title="Delete"
                                  disabled={deleteMutation.isPending}
                                >
                                  {deleteMutation.isPending &&
                                  deleteMutation.variables?.path === file.path ? (
                                    <Loader2 className="size-4 animate-spin" />
                                  ) : (
                                    <Trash2 className="size-4" />
                                  )}
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete this file?</AlertDialogTitle>
                                  <AlertDialogDescription className="break-words">
                                    "{file.name}" will be permanently deleted. You can't undo this.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => {
                                      deleteMutation.mutate({ path: file.path, currentPath });
                                    }}
                                    className={buttonVariants({ variant: 'destructive' })}
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {filteredFiles.length > 0 && (
          <p className="border-t px-4 py-2 text-sm tabular-nums text-muted-foreground">
            {fileCount} file{fileCount !== 1 && 's'}, {folderCount} folder{folderCount !== 1 && 's'}
          </p>
        )}
      </Card>
    </div>
  );
}
