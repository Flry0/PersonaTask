import { useLocalStorage } from './useLocalStorage';
import { useCallback, useMemo } from 'react';

export type TopicStatus = 'not-learned' | 'learning' | 'review' | 'learned' | 'important';

export interface Topic {
  id: string;
  name: string;
  status: TopicStatus;
}

export interface Unit {
  id: string;
  name: string;
  topics: Topic[];
}

export interface Subject {
  id: string;
  name: string;
  color: string;
  units: Unit[];
}

export interface Grade {
  id: string;
  name: string;
  subjects: Subject[];
}

const defaultData: Grade[] = [];

export function useAcademic() {
  const [data, setData] = useLocalStorage<Grade[]>('personatask-academic', defaultData);

  const updateTopicStatus = useCallback((topicId: string, status: TopicStatus) => {
    setData(prev => prev.map(grade => ({
      ...grade,
      subjects: grade.subjects.map(subject => ({
        ...subject,
        units: subject.units.map(unit => ({
          ...unit,
          topics: unit.topics.map(topic =>
            topic.id === topicId ? { ...topic, status } : topic
          ),
        })),
      })),
    })));
  }, [setData]);

  const cycleTopicStatus = useCallback((topicId: string) => {
    const statusCycle: TopicStatus[] = ['not-learned', 'learning', 'review', 'learned', 'important'];

    setData(prev => prev.map(grade => ({
      ...grade,
      subjects: grade.subjects.map(subject => ({
        ...subject,
        units: subject.units.map(unit => ({
          ...unit,
          topics: unit.topics.map(topic => {
            if (topic.id !== topicId) return topic;
            const currentIndex = statusCycle.indexOf(topic.status);
            const nextIndex = (currentIndex + 1) % statusCycle.length;
            return { ...topic, status: statusCycle[nextIndex] };
          }),
        })),
      })),
    })));
  }, [setData]);

  const stats = useMemo(() => {
    let learned = 0, learning = 0, review = 0, notLearned = 0;

    data.forEach(grade => {
      grade.subjects.forEach(subject => {
        subject.units.forEach(unit => {
          unit.topics.forEach(topic => {
            if (topic.status === 'learned' || topic.status === 'important') learned++;
            else if (topic.status === 'learning') learning++;
            else if (topic.status === 'review') review++;
            else notLearned++;
          });
        });
      });
    });

    return { learned, learning, review, notLearned };
  }, [data]);

  const addGrade = useCallback((name: string) => {
    setData(prev => [...prev, { id: Date.now().toString(), name, subjects: [] }]);
  }, [setData]);

  const removeGrade = useCallback((id: string) => {
    setData(prev => prev.filter(g => g.id !== id));
  }, [setData]);

  const addSubject = useCallback((gradeId: string, name: string) => {
    setData(prev => prev.map(g => {
      if (g.id !== gradeId) return g;
      return {
        ...g,
        subjects: [...g.subjects, { id: Date.now().toString(), name, color: 'cyan', units: [] }]
      };
    }));
  }, [setData]);

  const removeSubject = useCallback((gradeId: string, subjectId: string) => {
    setData(prev => prev.map(g => {
      if (g.id !== gradeId) return g;
      return {
        ...g,
        subjects: g.subjects.filter(s => s.id !== subjectId)
      };
    }));
  }, [setData]);

  const addUnit = useCallback((gradeId: string, subjectId: string, name: string) => {
    setData(prev => prev.map(g => {
      if (g.id !== gradeId) return g;
      return {
        ...g,
        subjects: g.subjects.map(s => {
          if (s.id !== subjectId) return s;
          return {
            ...s,
            units: [...s.units, { id: Date.now().toString(), name, topics: [] }]
          };
        })
      };
    }));
  }, [setData]);

  const removeUnit = useCallback((gradeId: string, subjectId: string, unitId: string) => {
    setData(prev => prev.map(g => {
      if (g.id !== gradeId) return g;
      return {
        ...g,
        subjects: g.subjects.map(s => {
          if (s.id !== subjectId) return s;
          return {
            ...s,
            units: s.units.filter(u => u.id !== unitId)
          };
        })
      };
    }));
  }, [setData]);

  const addTopic = useCallback((gradeId: string, subjectId: string, unitId: string, name: string) => {
    setData(prev => prev.map(g => {
      if (g.id !== gradeId) return g;
      return {
        ...g,
        subjects: g.subjects.map(s => {
          if (s.id !== subjectId) return s;
          return {
            ...s,
            units: s.units.map(u => {
              if (u.id !== unitId) return u;
              return {
                ...u,
                topics: [...u.topics, { id: Date.now().toString(), name, status: 'not-learned' }]
              };
            })
          };
        })
      };
    }));
  }, [setData]);

  const removeTopic = useCallback((gradeId: string, subjectId: string, unitId: string, topicId: string) => {
    setData(prev => prev.map(g => {
      if (g.id !== gradeId) return g;
      return {
        ...g,
        subjects: g.subjects.map(s => {
          if (s.id !== subjectId) return s;
          return {
            ...s,
            units: s.units.map(u => {
              if (u.id !== unitId) return u;
              return {
                ...u,
                topics: u.topics.filter(t => t.id !== topicId)
              };
            })
          };
        })
      };
    }));
  }, [setData]);

  return {
    data,
    updateTopicStatus,
    cycleTopicStatus,
    stats,
    addGrade, removeGrade,
    addSubject, removeSubject,
    addUnit, removeUnit,
    addTopic, removeTopic
  };
}
