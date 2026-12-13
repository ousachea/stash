import React from "react";
import { Link } from "react-router-dom";
import { useIntl } from "react-intl";
import * as GQL from "src/core/generated-graphql";
import TextUtils from "src/utils/text";
import { CountryFlag } from "src/components/Shared/CountryFlag";
import { cupSize, topCounts } from "src/utils/idol";
import { PatchComponent } from "src/patch";

interface IProps {
  performer: GQL.PerformerDataFragment;
}

interface IStat {
  label: string;
  value: React.ReactNode;
  note?: string;
}

const IdolStats: React.FC<IProps> = ({ performer }) => {
  const intl = useIntl();
  const age = TextUtils.age(performer.birthdate, performer.death_date);
  const cup = cupSize(performer.measurements);

  const stats: IStat[] = [];
  if (age) {
    stats.push({
      label: intl.formatMessage({ id: "age" }),
      value: age,
      note: TextUtils.formatFuzzyDate(intl, performer.birthdate ?? undefined),
    });
  }
  if (performer.height_cm) {
    stats.push({
      label: intl.formatMessage({ id: "height" }),
      value: `${performer.height_cm} cm`,
    });
  }
  if (cup) {
    stats.push({ label: intl.formatMessage({ id: "cup" }), value: cup });
  }
  if (performer.measurements) {
    stats.push({
      label: intl.formatMessage({ id: "measurements" }),
      value: performer.measurements,
    });
  }
  if (performer.country) {
    stats.push({
      label: intl.formatMessage({ id: "country" }),
      value: <CountryFlag country={performer.country} includeName />,
    });
  }
  stats.push({
    label: intl.formatMessage({ id: "scenes" }),
    value: performer.scene_count,
  });

  return (
    <div className="idol-stats">
      {stats.map((s) => (
        <div className="idol-stat" key={s.label}>
          <div className="idol-stat-label">{s.label}</div>
          <div className="idol-stat-value">{s.value}</div>
          {s.note && <div className="idol-stat-note">{s.note}</div>}
        </div>
      ))}
    </div>
  );
};

const Breakdown: React.FC<{
  title: string;
  rows: { id: string; name: string; count: number }[];
  linkPrefix: string;
}> = ({ title, rows, linkPrefix }) => {
  if (!rows.length) return null;
  const max = rows[0].count;
  return (
    <div className="idol-breakdown">
      <h3>{title}</h3>
      {rows.map((r) => (
        <Link className="idol-breakdown-row" key={r.id} to={linkPrefix + r.id}>
          <span className="idol-breakdown-name">{r.name}</span>
          <span className="idol-breakdown-bar">
            <span style={{ width: `${(r.count / max) * 100}%` }} />
          </span>
          <span className="idol-breakdown-count">{r.count}</span>
        </Link>
      ))}
    </div>
  );
};

const IdolBreakdowns: React.FC<IProps> = ({ performer }) => {
  const intl = useIntl();
  const { data } = GQL.useFindPerformerSceneSourcesQuery({
    variables: { performer_id: performer.id },
  });
  const scenes = data?.findScenes.scenes ?? [];
  const studios = topCounts(
    scenes.flatMap((s) => (s.studio ? [s.studio] : []))
  );
  const series = topCounts(scenes.flatMap((s) => s.groups.map((g) => g.group)));

  if (!studios.length && !series.length) return null;
  return (
    <div className="idol-breakdowns">
      <Breakdown
        title={intl.formatMessage({ id: "studios" })}
        rows={studios}
        linkPrefix="/studios/"
      />
      <Breakdown
        title={intl.formatMessage({ id: "groups" })}
        rows={series}
        linkPrefix="/groups/"
      />
    </div>
  );
};

// Stat tiles plus studio/series breakdown shown at the top of an idol's page.
export const IdolProfile: React.FC<IProps> = PatchComponent(
  "IdolProfile",
  ({ performer }) => (
    <div className="idol-profile">
      <IdolStats performer={performer} />
      <IdolBreakdowns performer={performer} />
    </div>
  )
);
