import React from "react";
import { Card, CardHeader, CardDescription, CardContent, CardFooter } from "@/components/ui/Card";
import { FileQuestion, ArrowLeft, FolderKanban } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";

export default function AuthenticatedNotFound() {
  return (
    <div className="py-12 flex flex-col items-center justify-center">
      <Card className="w-full max-w-md shadow-sm border-line">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto w-12 h-12 rounded-xl bg-surface-2 text-ink-2 flex items-center justify-center mb-3">
            <FileQuestion aria-hidden="true" className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">
            Resource Not Found
          </h1>
          <CardDescription className="mt-1">
            The project or change request you requested does not exist or has been removed.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center text-sm text-ink-2 leading-relaxed pt-4">
          Please check the URL or return to your projects list to locate your scope baselines.
        </CardContent>
        <CardFooter className="flex justify-center gap-3 pt-4 border-t border-divider">
          <ButtonLink
            href="/projects"
            variant="secondary"
            size="sm"
            leftIcon={<FolderKanban aria-hidden="true" className="w-4 h-4" />}
          >
            View All Projects
          </ButtonLink>
          <ButtonLink
            href="/dashboard"
            variant="primary"
            size="sm"
            leftIcon={<ArrowLeft aria-hidden="true" className="w-4 h-4" />}
          >
            Dashboard
          </ButtonLink>
        </CardFooter>
      </Card>
    </div>
  );
}

