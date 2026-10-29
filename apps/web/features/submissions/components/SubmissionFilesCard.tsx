import React from "react";
import type { SubmissionFile } from "@/types";
import { formatDate } from "@/utils/formatters";
import { FileText, Download } from "@repo/ui/icons";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@repo/ui/card";
import { Badge } from "@repo/ui/badge";
import { Button } from "@repo/ui/button";

interface SubmissionFilesCardProps {
  files: SubmissionFile[];
}

export function SubmissionFilesCard({ files }: SubmissionFilesCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">
          Lampiran Berkas Manuskrip
        </CardTitle>
        <CardDescription />
      </CardHeader>
      <CardContent>
        {files.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">
            Belum ada berkas naskah yang diunggah (masih dalam status draf).
          </p>
        ) : (
          <div className="space-y-3">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/40 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-foreground">
                        {file.fileName}
                      </p>
                      <Badge variant="outline" className="text-[10px]">
                        v{file.version}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Ukuran: {file.fileSize || "2.1 MB"} • Diunggah {formatDate(file.uploadedAt)}
                    </p>
                  </div>
                </div>

                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    alert(`Simulasi unduh berkas: ${file.fileName}`);
                  }}
                >
                  <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                    <Download className="h-3.5 w-3.5" />
                    Unduh
                  </Button>
                </a>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
