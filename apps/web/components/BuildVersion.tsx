export default function BuildVersion() {
  const version = process.env.NEXT_PUBLIC_APP_VERSION || "local";
  const commit = process.env.NEXT_PUBLIC_COMMIT_SHA || "development";

  return (
    <div
      className="build-version"
      data-build-version={version}
      data-build-commit={commit}
      title={`Version de production ${version} — commit ${commit}`}
      aria-label={`Version SANKO ${version}, commit ${commit.slice(0, 7)}`}
    >
      SANKO · v{version} · {commit.slice(0, 7)}
    </div>
  );
}
