import Link from "next/link";
import { Upload, ArrowRight, Compass } from "lucide-react";

export default function EmptyAnalysisState({
  title = "No outfit analyzed yet",
  description = "Upload an outfit photo on the home page first so StylePulse can detect your garments, colors, and style.",
}) {
  return (
    <div className="page-wrap">
      <div className="editorial-card empty-state mx-auto max-w-xl">
        <span className="empty-icon">
          <Upload className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className="empty-actions">
          <Link href="/" className="btn btn-primary">
            <span>Go to Upload</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link href="/discover" className="btn btn-secondary">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Explore Discover</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
