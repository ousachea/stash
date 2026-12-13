import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { FormattedMessage } from "react-intl";
import * as GQL from "src/core/generated-graphql";
import { useFindScenes } from "src/core/StashService";
import { sortPerformers } from "src/core/performers";
import { ListFilterModel } from "src/models/list-filter/filter";
import { PerformersCriterion } from "src/models/list-filter/criteria/performers";
import NavUtils from "src/utils/navigation";
import { idolNames } from "src/utils/idol";
import { SceneCard } from "../SceneCard";

const shown = 6;

// A row of the lead idol's other releases, newest first.
export const MoreFromIdol: React.FC<{ scene: GQL.SceneDataFragment }> = ({
  scene,
}) => {
  const idol = sortPerformers(scene.performers)[0];

  const filter = useMemo(() => {
    if (!idol) return undefined;
    const f = new ListFilterModel(GQL.FilterMode.Scenes, undefined);
    const c = new PerformersCriterion();
    c.value.items = [{ id: idol.id, label: idol.name }];
    f.criteria.push(c);
    f.sortBy = "date";
    f.sortDirection = GQL.SortDirectionEnum.Desc;
    f.itemsPerPage = shown + 1; // one extra in case the current scene is in it
    return f;
  }, [idol]);

  const { data } = useFindScenes(filter);
  const others = (data?.findScenes.scenes ?? [])
    .filter((s) => s.id !== scene.id)
    .slice(0, shown);

  if (!idol || !others.length) return null;

  return (
    <div className="more-from-idol">
      <div className="more-from-idol-header">
        <h6>
          <FormattedMessage
            id="more_from"
            values={{ name: idolNames(idol.name, idol.alias_list).primary }}
          />
        </h6>
        <Link to={NavUtils.makePerformerScenesUrl(idol)}>
          <FormattedMessage id="view_all" />
        </Link>
      </div>
      <div className="more-from-idol-row">
        {others.map((s) => (
          <SceneCard key={s.id} scene={s} width={150} compact />
        ))}
      </div>
    </div>
  );
};
